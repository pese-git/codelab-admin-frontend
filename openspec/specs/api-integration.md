# OpenSpec: API Integration Спецификация

**Версия:** 1.0.0  
**Статус:** 📋 Production Ready  
**Дата создания:** 4 апреля 2026

---

## 📡 Обзор API интеграции

Admin Frontend взаимодействует с двумя основными микросервисами:

1. **codelab-auth-service** — управление пользователями и аутентификацией
2. **codelab-core-service** — управление LLM провайдерами и аудитом

**Base URLs:**
- Auth Service: `http://auth-service:8003/` (в production: переменная окружения `NEXT_PUBLIC_AUTH_URL`)
- Core Service: `http://core-service:8001/` (в production: переменная окружения `NEXT_PUBLIC_API_URL`)

**Версия API:** v1

---

## 🔐 Аутентификация и авторизация

### Базовая аутентификация

Все запросы требуют JWT Bearer Token в заголовке:

```
Authorization: Bearer {access_token}
```

### OAuth2 Token Flow

**Endpoint:** `POST {NEXT_PUBLIC_AUTH_URL}/oauth/token`

Получение JWT token при логине администратора:

```http
POST /oauth/token HTTP/1.1
Host: auth-service:8003
Content-Type: application/x-www-form-urlencoded

grant_type=password&
username=admin@example.com&
password=SecurePassword123!&
client_id=codelab-admin&
scope=admin:read+admin:write+admin:users+admin:llm+admin:audit+admin:config
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_token": "refresh_token_value",
  "scope": "admin:read admin:write admin:users admin:llm admin:audit admin:config"
}
```

**Error Response (400 Bad Request):**
```json
{
  "error": "invalid_grant",
  "error_description": "Invalid username or password"
}
```

### Refresh Token Flow

**Endpoint:** `POST {NEXT_PUBLIC_AUTH_URL}/oauth/token`

Автоматическое обновление access_token перед истечением:

```http
POST /oauth/token HTTP/1.1
Host: auth-service:8003
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&
refresh_token={refresh_token}&
client_id=codelab-admin
```

**Response (200 OK):**
```json
{
  "access_token": "new_access_token...",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_token": "new_refresh_token..."
}
```

### Required Scopes

| Scope | Описание | API Endpoints |
|-------|---------|---------------|
| `admin:read` | Чтение данных администратора (GET, HEAD) | Все GET endpoints |
| `admin:write` | Запись данных (POST, PATCH, DELETE) | Все POST, PATCH, DELETE endpoints |
| `admin:audit` | Доступ к audit log | `/admin/audit-log/*`, `/admin/events/*` |
| `admin:users` | Управление пользователями | `/admin/users/*` |
| `admin:llm` | Управление LLM провайдерами | `/admin/llm-providers/*` |
| `admin:config` | Управление конфигурацией | `/admin/settings/*` |

---

## 👥 User Management API (Auth Service)

### 1. GET /admin/users

**Назначение:** Получить список всех пользователей с фильтрацией и пагинацией

**Base URL:** `{NEXT_PUBLIC_AUTH_URL}`

**Endpoint:** `GET /admin/users?status=active&search=john&page=1&limit=20`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:users`)

**Query Parameters:**

| Параметр | Тип | Обязательно | Description |
|----------|-----|-----------|-------------|
| `search` | string | ❌ | Поиск по email или username (частичное совпадение) |
| `status` | enum | ❌ | Фильтр: `active`, `inactive`, `suspended`, `deleted` |
| `created_from` | ISO 8601 | ❌ | Фильтр по дате создания (от) |
| `created_to` | ISO 8601 | ❌ | Фильтр по дате создания (до) |
| `page` | integer | ❌ | Номер страницы (default: 1, min: 1) |
| `limit` | integer | ❌ | Количество результатов на странице (default: 20, min: 1, max: 100) |
| `sort_by` | string | ❌ | Поле сортировки: `created_at`, `last_login`, `email`, `username` |
| `sort_order` | enum | ❌ | `asc` или `desc` (default: `desc`) |

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "username": "john_doe",
      "status": "active",
      "role": "user",
      "created_at": "2026-03-15T10:30:00Z",
      "updated_at": "2026-04-02T14:25:00Z",
      "last_login_at": "2026-04-02T14:25:00Z",
      "last_login_ip": "192.168.1.1",
      "email_verified": true,
      "email_verified_at": "2026-03-15T10:35:00Z",
      "password_reset_at": null,
      "deleted_at": null,
      "sessions_count": 2
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "pages": 8
  }
}
```

**Error Responses:**

```json
// 401 Unauthorized
{
  "error": "invalid_token",
  "error_description": "Token is invalid or expired"
}

// 403 Forbidden
{
  "error": "insufficient_scope",
  "error_description": "Required scope: admin:users"
}

// 400 Bad Request
{
  "error": "invalid_request",
  "error_description": "Invalid query parameters",
  "details": {
    "limit": "Must be between 1 and 100"
  }
}
```

**Implementation Notes:**
- Использовать debouncing для поиска (300ms)
- Кэширование результатов в React Query с cache time 5 минут
- Автоматический refetch при смене фильтров
- Для больших списков использовать virtual scrolling

**TypeScript Type:**
```typescript
interface User {
  id: string;
  email: string;
  username: string;
  status: 'active' | 'inactive' | 'suspended' | 'deleted';
  role: 'user' | 'admin' | 'moderator';
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
  last_login_ip: string | null;
  email_verified: boolean;
  email_verified_at: string | null;
  password_reset_at: string | null;
  deleted_at: string | null;
  sessions_count: number;
}

interface UserListResponse {
  data: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
```

---

### 2. GET /admin/users/{user_id}

**Назначение:** Получить детальную информацию о пользователе

**Endpoint:** `GET /admin/users/{user_id}`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:users`)

**Path Parameters:**

| Параметр | Тип | Описание |
|----------|-----|---------|
| `user_id` | string (UUID) | ID пользователя |

**Success Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "username": "john_doe",
  "status": "active",
  "role": "user",
  "profile": {
    "first_name": "John",
    "last_name": "Doe",
    "avatar_url": "https://api.example.com/avatars/john.jpg",
    "timezone": "Europe/Minsk"
  },
  "created_at": "2026-03-15T10:30:00Z",
  "updated_at": "2026-04-02T14:25:00Z",
  "last_login_at": "2026-04-02T14:25:00Z",
  "last_login_ip": "192.168.1.1",
  "email_verified": true,
  "email_verified_at": "2026-03-15T10:35:00Z",
  "password_reset_at": null,
  "deleted_at": null,
  "sessions": [
    {
      "id": "sess_001",
      "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      "ip_address": "192.168.1.1",
      "created_at": "2026-04-02T14:25:00Z",
      "last_activity_at": "2026-04-04T18:20:00Z",
      "expires_at": "2026-04-11T14:25:00Z",
      "is_active": true
    }
  ],
  "projects": [
    {
      "id": "proj_001",
      "name": "AI Agent Project",
      "created_at": "2026-03-20T10:00:00Z"
    }
  ]
}
```

**Error Responses:**

```json
// 404 Not Found
{
  "error": "not_found",
  "error_description": "User not found"
}

// 401 Unauthorized
{
  "error": "invalid_token",
  "error_description": "Token is invalid or expired"
}
```

**TypeScript Type:**
```typescript
interface UserProfile {
  first_name: string;
  last_name: string;
  avatar_url?: string;
  timezone: string;
}

interface UserSession {
  id: string;
  user_agent: string;
  ip_address: string;
  created_at: string;
  last_activity_at: string;
  expires_at: string;
  is_active: boolean;
}

interface UserProject {
  id: string;
  name: string;
  created_at: string;
}

interface UserDetail extends User {
  profile: UserProfile;
  sessions: UserSession[];
  projects: UserProject[];
}
```

---

### 3. GET /admin/users/{user_id}/sessions

**Назначение:** Получить список активных сессий пользователя

**Endpoint:** `GET /admin/users/{user_id}/sessions`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:users`)

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "sess_001",
      "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      "ip_address": "192.168.1.1",
      "created_at": "2026-04-02T14:25:00Z",
      "last_activity_at": "2026-04-04T18:20:00Z",
      "expires_at": "2026-04-11T14:25:00Z",
      "is_active": true
    },
    {
      "id": "sess_002",
      "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X)",
      "ip_address": "10.0.0.5",
      "created_at": "2026-04-01T09:10:00Z",
      "last_activity_at": "2026-04-03T16:40:00Z",
      "expires_at": "2026-04-08T09:10:00Z",
      "is_active": true
    }
  ]
}
```

---

### 4. PATCH /admin/users/{user_id}/status

**Назначение:** Изменить статус пользователя (activate, deactivate, suspend, delete)

**Endpoint:** `PATCH /admin/users/{user_id}/status`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:users`)

**Request Body:**

```json
{
  "status": "suspended",
  "reason": "Account violation policy"
}
```

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "status": "suspended",
  "updated_at": "2026-04-04T18:20:00Z"
}
```

**Error Response (400 Bad Request):**

```json
{
  "error": "invalid_status",
  "error_description": "Invalid status transition. User is already suspended."
}
```

---

### 5. POST /admin/users/{user_id}/reset-password

**Назначение:** Отправить email со ссылкой для сброса пароля

**Endpoint:** `POST /admin/users/{user_id}/reset-password`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:users`)

**Request Body:**

```json
{
  "send_email": true
}
```

**Response (200 OK):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "john@example.com",
  "message": "Password reset email sent successfully"
}
```

---

### 6. DELETE /admin/users/{user_id}

**Назначение:** Удалить пользователя (soft delete)

**Endpoint:** `DELETE /admin/users/{user_id}`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:users`)

**Response (204 No Content)**

---

## 🤖 LLM Providers API (Core Service)

### 1. GET /admin/llm-providers

**Назначение:** Получить список всех LLM провайдеров

**Base URL:** `{NEXT_PUBLIC_API_URL}`

**Endpoint:** `GET /admin/llm-providers?status=active&page=1&limit=20`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:llm`)

**Query Parameters:**

| Параметр | Тип | Обязательно | Description |
|----------|-----|-----------|-------------|
| `status` | enum | ❌ | Фильтр: `active`, `inactive`, `testing`, `error` |
| `page` | integer | ❌ | Номер страницы (default: 1) |
| `limit` | integer | ❌ | Количество результатов (default: 20, max: 100) |

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "prov_001",
      "name": "OpenAI Production",
      "type": "openai",
      "status": "active",
      "enabled": true,
      "config": {
        "api_key": "sk-...****",
        "organization_id": "org-123"
      },
      "models": ["gpt-4", "gpt-3.5-turbo"],
      "created_at": "2026-01-10T10:00:00Z",
      "updated_at": "2026-04-02T14:25:00Z",
      "last_tested_at": "2026-04-04T16:00:00Z",
      "last_test_status": "success"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "pages": 1
  }
}
```

**TypeScript Type:**
```typescript
interface LLMProvider {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'other';
  status: 'active' | 'inactive' | 'testing' | 'error';
  enabled: boolean;
  config: {
    api_key: string; // masked
    [key: string]: any;
  };
  models: string[];
  created_at: string;
  updated_at: string;
  last_tested_at: string | null;
  last_test_status: 'success' | 'failed' | null;
}
```

---

### 2. GET /admin/llm-providers/{provider_id}

**Назначение:** Получить детальную информацию о провайдере

**Endpoint:** `GET /admin/llm-providers/{provider_id}`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:llm`)

**Success Response (200 OK):**

```json
{
  "id": "prov_001",
  "name": "OpenAI Production",
  "type": "openai",
  "status": "active",
  "enabled": true,
  "config": {
    "api_key": "sk-...****",
    "organization_id": "org-123"
  },
  "models": ["gpt-4", "gpt-3.5-turbo", "gpt-4-vision"],
  "created_at": "2026-01-10T10:00:00Z",
  "updated_at": "2026-04-02T14:25:00Z",
  "last_tested_at": "2026-04-04T16:00:00Z",
  "last_test_status": "success",
  "usage": {
    "total_requests": 1250,
    "total_tokens": 450000,
    "cost": 45.50,
    "period": "month"
  }
}
```

---

### 3. POST /admin/llm-providers

**Назначение:** Создать новый LLM провайдер

**Endpoint:** `POST /admin/llm-providers`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:llm`)

**Request Body:**

```json
{
  "name": "Anthropic Production",
  "type": "anthropic",
  "enabled": true,
  "config": {
    "api_key": "sk-ant-...",
    "organization_id": "org-123"
  },
  "models": ["claude-3-opus", "claude-3-sonnet"]
}
```

**Response (201 Created):**

```json
{
  "id": "prov_002",
  "name": "Anthropic Production",
  "type": "anthropic",
  "status": "inactive",
  "enabled": true,
  "created_at": "2026-04-04T18:20:00Z"
}
```

---

### 4. PATCH /admin/llm-providers/{provider_id}

**Назначение:** Обновить конфигурацию провайдера

**Endpoint:** `PATCH /admin/llm-providers/{provider_id}`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:llm`)

**Request Body:**

```json
{
  "name": "OpenAI Production Updated",
  "enabled": false,
  "config": {
    "api_key": "sk-new-key...",
    "organization_id": "org-456"
  }
}
```

**Response (200 OK):**

```json
{
  "id": "prov_001",
  "name": "OpenAI Production Updated",
  "enabled": false,
  "updated_at": "2026-04-04T18:20:00Z"
}
```

---

### 5. POST /admin/llm-providers/{provider_id}/test

**Назначение:** Тестировать подключение к провайдеру

**Endpoint:** `POST /admin/llm-providers/{provider_id}/test`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:llm`)

**Request Body:**

```json
{
  "model": "gpt-3.5-turbo",
  "prompt": "Say hello world"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Connection successful",
  "response": "Hello world",
  "latency_ms": 250,
  "test_at": "2026-04-04T18:20:00Z"
}
```

**Error Response (400 Bad Request):**

```json
{
  "success": false,
  "message": "Connection failed",
  "error": "API key invalid or expired",
  "test_at": "2026-04-04T18:20:00Z"
}
```

---

### 6. DELETE /admin/llm-providers/{provider_id}

**Назначение:** Удалить LLM провайдер

**Endpoint:** `DELETE /admin/llm-providers/{provider_id}`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:llm`)

**Response (204 No Content)**

---

### 7. GET /admin/llm-providers/{provider_id}/usage

**Назначение:** Получить статистику использования провайдера

**Endpoint:** `GET /admin/llm-providers/{provider_id}/usage?period=month&from=2026-03-04&to=2026-04-04`

**Query Parameters:**

| Параметр | Тип | Описание |
|----------|-----|---------|
| `period` | enum | `day`, `week`, `month`, `custom` |
| `from` | ISO 8601 | Начальная дата (для custom period) |
| `to` | ISO 8601 | Конечная дата (для custom period) |

**Success Response (200 OK):**

```json
{
  "provider_id": "prov_001",
  "period": "month",
  "from": "2026-03-04",
  "to": "2026-04-04",
  "summary": {
    "total_requests": 1250,
    "total_tokens": 450000,
    "cost": 45.50,
    "estimated_cost": 50.00
  },
  "daily_stats": [
    {
      "date": "2026-04-04",
      "requests": 120,
      "tokens": 42000,
      "cost": 4.20
    }
  ],
  "models_breakdown": [
    {
      "model": "gpt-4",
      "requests": 500,
      "tokens": 200000,
      "cost": 30.00
    },
    {
      "model": "gpt-3.5-turbo",
      "requests": 750,
      "tokens": 250000,
      "cost": 15.50
    }
  ]
}
```

---

## 📊 Audit Log API (Core Service)

### 1. GET /admin/audit-log

**Назначение:** Получить логи всех действий администраторов

**Endpoint:** `GET /admin/audit-log?action=user.created&resource_type=user&page=1&limit=50`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:audit`)

**Query Parameters:**

| Параметр | Тип | Описание |
|----------|-----|---------|
| `action` | string | Фильтр по типу действия |
| `resource_type` | enum | `user`, `provider`, `config`, `session` |
| `actor_id` | string | ID администратора |
| `status` | enum | `success`, `failure` |
| `created_from` | ISO 8601 | Дата от |
| `created_to` | ISO 8601 | Дата до |
| `page` | integer | Номер страницы (default: 1) |
| `limit` | integer | Результатов на странице (default: 50, max: 100) |

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "evt_001",
      "action": "user.created",
      "resource_type": "user",
      "resource_id": "550e8400-e29b-41d4-a716-446655440000",
      "actor_id": "admin_001",
      "actor_email": "admin@example.com",
      "ip_address": "192.168.1.100",
      "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      "status": "success",
      "details": {
        "email": "john@example.com",
        "username": "john_doe"
      },
      "created_at": "2026-04-04T18:20:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 5000,
    "pages": 100
  }
}
```

**TypeScript Type:**
```typescript
interface AuditEvent {
  id: string;
  action: string;
  resource_type: 'user' | 'provider' | 'config' | 'session';
  resource_id: string;
  actor_id: string;
  actor_email: string;
  ip_address: string;
  user_agent: string;
  status: 'success' | 'failure';
  details: Record<string, any>;
  created_at: string;
}
```

---

### 2. GET /admin/audit-log/{event_id}

**Назначение:** Получить детали конкретного события

**Endpoint:** `GET /admin/audit-log/{event_id}`

**Success Response (200 OK):**

```json
{
  "id": "evt_001",
  "action": "user.password_reset",
  "resource_type": "user",
  "resource_id": "550e8400-e29b-41d4-a716-446655440000",
  "actor_id": "admin_001",
  "actor_email": "admin@example.com",
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
  "status": "success",
  "details": {
    "user_email": "john@example.com",
    "reset_method": "email",
    "email_sent": true
  },
  "created_at": "2026-04-04T18:20:00Z"
}
```

---

### 3. GET /admin/events/security

**Назначение:** Получить security-related события

**Endpoint:** `GET /admin/events/security?severity=high&page=1&limit=50`

**Query Parameters:**

| Параметр | Тип | Описание |
|----------|-----|---------|
| `severity` | enum | `low`, `medium`, `high`, `critical` |
| `event_type` | string | `login_failed`, `unauthorized_access`, etc. |
| `page` | integer | Номер страницы |
| `limit` | integer | Результатов на странице |

**Success Response (200 OK):**

```json
{
  "data": [
    {
      "id": "sec_001",
      "event_type": "login_failed",
      "severity": "medium",
      "user_email": "attacker@example.com",
      "ip_address": "10.0.0.1",
      "details": {
        "attempts": 3,
        "last_attempt": "2026-04-04T18:15:00Z"
      },
      "created_at": "2026-04-04T18:15:00Z"
    }
  ]
}
```

---

## 📈 Dashboard Stats API (Core Service)

### 1. GET /admin/dashboard/stats

**Назначение:** Получить основную статистику системы

**Endpoint:** `GET /admin/dashboard/stats`

**Authentication:** Bearer Token (scope: `admin:read`)

**Success Response (200 OK):**

```json
{
  "overview": {
    "active_users": 245,
    "active_users_change": 12,
    "active_projects": 38,
    "active_projects_change": 2,
    "daily_requests": 15420,
    "daily_requests_change": -5,
    "system_health": "healthy"
  },
  "services": {
    "auth_service": {
      "status": "healthy",
      "latency_ms": 45,
      "uptime_percent": 99.95
    },
    "core_service": {
      "status": "healthy",
      "latency_ms": 120,
      "uptime_percent": 99.90
    }
  }
}
```

---

### 2. GET /admin/dashboard/usage

**Назначение:** Получить метрики использования (для графиков)

**Endpoint:** `GET /admin/dashboard/usage?period=24h`

**Query Parameters:**

| Параметр | Тип | Описание |
|----------|-----|---------|
| `period` | enum | `6h`, `24h`, `7d`, `30d` |

**Success Response (200 OK):**

```json
{
  "period": "24h",
  "data": [
    {
      "timestamp": "2026-04-04T00:00:00Z",
      "requests": 625,
      "tokens": 125000,
      "active_users": 80
    },
    {
      "timestamp": "2026-04-04T01:00:00Z",
      "requests": 580,
      "tokens": 116000,
      "active_users": 65
    }
  ]
}
```

---

### 3. GET /admin/dashboard/costs

**Назначение:** Получить информацию о затратах на LLM

**Endpoint:** `GET /admin/dashboard/costs?period=month`

**Success Response (200 OK):**

```json
{
  "period": "month",
  "from": "2026-03-04",
  "to": "2026-04-04",
  "summary": {
    "total_cost": 1250.50,
    "estimated_total": 1350.00,
    "daily_average": 41.68
  },
  "by_provider": [
    {
      "provider_name": "OpenAI",
      "cost": 800.00,
      "percent": 64.0,
      "requests": 5000
    },
    {
      "provider_name": "Anthropic",
      "cost": 450.50,
      "percent": 36.0,
      "requests": 3000
    }
  ],
  "by_model": [
    {
      "model": "gpt-4",
      "cost": 500.00,
      "percent": 40.0,
      "requests": 2000
    }
  ]
}
```

---

## 🏥 Health Check API (Core Service)

### 1. GET /admin/health/services

**Назначение:** Получить статус здоровья всех микросервисов

**Endpoint:** `GET /admin/health/services`

**Success Response (200 OK):**

```json
{
  "status": "healthy",
  "services": [
    {
      "name": "auth-service",
      "status": "healthy",
      "latency_ms": 45,
      "uptime_percent": 99.95,
      "last_check": "2026-04-04T18:20:00Z"
    },
    {
      "name": "core-service",
      "status": "healthy",
      "latency_ms": 120,
      "uptime_percent": 99.90,
      "last_check": "2026-04-04T18:20:00Z"
    },
    {
      "name": "database",
      "status": "healthy",
      "latency_ms": 5,
      "last_check": "2026-04-04T18:20:00Z"
    }
  ]
}
```

---

## ⚙️ System Configuration API (Core Service)

### 1. GET /admin/settings

**Назначение:** Получить текущие системные настройки

**Endpoint:** `GET /admin/settings`

**Authentication:** Bearer Token (scope: `admin:read`, `admin:config`)

**Success Response (200 OK):**

```json
{
  "rate_limiting": {
    "requests_per_hour": 1000,
    "requests_per_day": 10000,
    "window_size_minutes": 60
  },
  "email": {
    "smtp_host": "smtp.example.com",
    "smtp_port": 587,
    "from_email": "noreply@example.com",
    "from_name": "CodeLab Admin"
  },
  "logging": {
    "retention_days": 90,
    "log_level": "info"
  }
}
```

---

### 2. PATCH /admin/settings

**Назначение:** Обновить системные настройки

**Endpoint:** `PATCH /admin/settings`

**Authentication:** Bearer Token (scope: `admin:write`, `admin:config`)

**Request Body:**

```json
{
  "rate_limiting": {
    "requests_per_hour": 2000
  },
  "email": {
    "smtp_host": "new-smtp.example.com"
  }
}
```

**Response (200 OK):**

```json
{
  "message": "Settings updated successfully",
  "updated_at": "2026-04-04T18:20:00Z"
}
```

---

### 3. POST /admin/settings/email/test

**Назначение:** Отправить тестовый email

**Endpoint:** `POST /admin/settings/email/test`

**Request Body:**

```json
{
  "recipient_email": "test@example.com"
}
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Test email sent successfully",
  "sent_to": "test@example.com"
}
```

---

## 🛠️ HTTP Client Implementation

### Base HTTP Client (`lib/api/http-client.ts`)

```typescript
import axios, { AxiosInstance } from 'axios';

export class HttpClient {
  private client: AxiosInstance;

  constructor(baseURL: string, getToken: () => string | null) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to every request
    this.client.interceptors.request.use((config) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle responses and errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => this.handleError(error)
    );
  }

  async get<T>(url: string, params?: any) {
    return this.client.get<T>(url, { params });
  }

  async post<T>(url: string, data?: any) {
    return this.client.post<T>(url, data);
  }

  async patch<T>(url: string, data?: any) {
    return this.client.patch<T>(url, data);
  }

  async delete<T>(url: string) {
    return this.client.delete<T>(url);
  }

  private handleError(error: any) {
    if (error.response?.status === 401) {
      // Token expired or invalid - refresh or redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
}
```

---

## 📋 Error Handling

### Common HTTP Status Codes

| Status | Meaning | Handling |
|--------|---------|----------|
| 200 | OK | Request successful |
| 201 | Created | Resource created |
| 204 | No Content | Success (no response body) |
| 400 | Bad Request | Validate input, show error message |
| 401 | Unauthorized | Token expired/invalid, redirect to login |
| 403 | Forbidden | Insufficient permissions, show error |
| 404 | Not Found | Resource doesn't exist, show error |
| 429 | Too Many Requests | Rate limited, retry after delay |
| 500 | Server Error | Show generic error, log to monitoring |

### Error Response Format

```json
{
  "error": "error_code",
  "error_description": "Human readable description",
  "details": {
    "field": "error message"
  }
}
```

---

## 🔄 Request/Response Flow

```
┌─────────────────────────────────────────────────────┐
│ Frontend Component                                   │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────┐
│ React Query Hook (e.g., useUsers)                   │
│ - Manages caching                                   │
│ - Handles retry logic                               │
│ - Provides loading/error states                     │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────┐
│ API Client (e.g., authClient.getUsers)              │
│ - Builds request                                    │
│ - Adds headers                                      │
│ - Validates types                                   │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓
┌─────────────────────────────────────────────────────┐
│ HTTP Client (axios)                                 │
│ - Intercepts requests (add token)                   │
│ - Sends HTTP request                                │
│ - Handles errors and redirects                      │
└────────────────┬────────────────────────────────────┘
                 │
                 ↓
        ┌────────────────┐
        │ Backend API    │
        │ (Auth/Core)    │
        └────────────────┘
```

---

## 📝 Implementation Checklist

- [ ] Implement `HttpClient` base class with interceptors
- [ ] Create `authClient` for user management endpoints
- [ ] Create `coreClient` for LLM and audit endpoints
- [ ] Implement React Query hooks for all endpoints
- [ ] Add error handling and retry logic
- [ ] Add request debouncing for search
- [ ] Add token refresh logic
- [ ] Add proper TypeScript types for all responses
- [ ] Add request/response logging in development
- [ ] Add monitoring for slow requests (> 1s)
- [ ] Add tests for all API clients
