# OpenSpec: Codelab Admin Frontend Спецификация

**Версия:** 1.0.0  
**Статус:** 📋 Production Ready  
**Дата создания:** 2 апреля 2026  
**Последнее обновление:** 4 апреля 2026

---

## 📋 Обзор проекта

### Назначение

**CodeLab Admin Frontend** — это веб-приложение администратора для управления платформой CodeLab. Интерфейс предоставляет инструменты для контроля пользователей, конфигурации LLM провайдеров, мониторинга системы и аудита событий.

### Цели

- ✅ Предоставить интуитивный интерфейс для администраторов системы
- ✅ Обеспечить полное управление пользователями и их доступом
- ✅ Централизовать управление LLM провайдерами
- ✅ Обеспечить полный аудит всех административных действий
- ✅ Предоставить аналитику использования ресурсов и затрат

### Scope (MVP)

**Функциональные модули:**
1. **User Management** — управление пользователями (list, details, actions)
2. **LLM Providers Management** — конфигурация провайдеров LLM
3. **Dashboard & Analytics** — мониторинг и аналитика системы
4. **Audit Log** — журнал всех действий администраторов
5. **System Configuration** — управление системными параметрами

**Целевая аудитория:**
- **System Administrators** — управление пользователями, конфигурация системы
- **DevOps/SRE** — мониторинг здоровья сервисов, анализ логов
- **Finance Team** — отслеживание затрат на LLM, статистика использования

---

## 🏗️ Архитектура

### Технологический стек

| Компонент | Выбор | Версия | Обоснование |
|-----------|-------|--------|-------------|
| **Framework** | Next.js | 15.5.6 | SSR/CSR, API routes, built-in middleware, optimal for admin UIs |
| **UI Library** | React | 19.1.1 | Modern React with concurrent features |
| **Component Library** | Ant Design | 5.27.0 | Rich admin components, tables, forms, modals, excellent for admin panels |
| **State Management** | TanStack React Query | 5.90.2 | Server state management, caching, background sync |
| **Validation** | Zod | 4.1.11 | Type-safe schema validation, TypeScript integration |
| **Language** | TypeScript | 5.9.3 | Type safety, developer experience, IDE support |
| **Styling** | CSS (Global) | - | Next.js default, minimal but functional |

### Backend интеграция

| Компонент | Сервис | Базовый URL | Версия API |
|-----------|--------|-------------|-----------|
| **Authentication & Users** | codelab-auth-service | `http://auth-service:8003` | v1 |
| **LLM Providers, Audit** | codelab-core-service | `http://core-service:8001` | v1 |
| **Real-time Events** | SSE/WebSocket | TBD | - |

### Архитектура приложения

```
┌─────────────────────────────────────────────────────┐
│         Admin Frontend (Next.js 15.5.6)             │
├─────────────────────────────────────────────────────┤
│  Pages (Server Components + Client Components)      │
│  ├── /                         (Landing/Redirect)   │
│  ├── /login                    (Auth)               │
│  ├── /admin                    (Protected Routes)   │
│  │   ├── /dashboard            (Overview)           │
│  │   ├── /users                (User Management)    │
│  │   ├── /users/[id]           (User Details)       │
│  │   ├── /llm-providers        (LLM Config)         │
│  │   ├── /llm-providers/[id]   (Provider Details)   │
│  │   ├── /audit-log            (Audit Events)       │
│  │   └── /settings             (System Config)      │
├─────────────────────────────────────────────────────┤
│  Components (Reusable UI)                           │
│  ├── /components/layout        (Admin Shell)        │
│  ├── /components/tables        (Data Tables)        │
│  ├── /components/forms         (Forms & Dialogs)    │
│  ├── /components/charts        (Charts, Stats)      │
│  └── /components/common        (Buttons, Cards)     │
├─────────────────────────────────────────────────────┤
│  Library Layer                                       │
│  ├── /lib/api                  (API Clients)        │
│  │   ├── auth-client.ts        (Users, Sessions)    │
│  │   ├── core-client.ts        (LLM, Audit)         │
│  │   └── http-client.ts        (Base HTTP layer)    │
│  ├── /lib/hooks                (React Hooks)        │
│  │   ├── useUsers              (User queries)       │
│  │   ├── useProviders          (LLM queries)        │
│  │   └── useAuth               (Auth state)         │
│  ├── /lib/types                (TypeScript types)   │
│  └── /lib/utils                (Helper functions)   │
├─────────────────────────────────────────────────────┤
│  Middleware & Auth                                   │
│  ├── middleware.ts             (Route protection)   │
│  ├── Auth guards               (Role checks)        │
│  └── Token refresh             (JWT management)     │
└─────────────────────────────────────────────────────┘
         ↓                      ↓
   ┌─────────────────┐  ┌──────────────────┐
   │  codelab-auth   │  │  codelab-core    │
   │    service      │  │     service      │
   │   (Port 8003)   │  │   (Port 8001)    │
   └─────────────────┘  └──────────────────┘
```

---

## 🎯 Функциональные требования

### 1. User Management

Полное управление пользователями платформы CodeLab.

#### Функции

| Функция | Описание | API Endpoint | Статус |
|---------|---------|--------------|--------|
| **User List** | Таблица всех пользователей с поиском и фильтрацией | `GET /admin/users` | ✅ MVP |
| **User Details** | Детальная информация о пользователе и история логинов | `GET /admin/users/{id}` | ✅ MVP |
| **User Actions** | Сброс пароля, блокировка, удаление аккаунта | `PATCH`, `DELETE /admin/users/{id}/*` | ✅ MVP |
| **Session Management** | Просмотр и завершение активных сессий пользователя | `GET /admin/users/{id}/sessions` | ✅ MVP |
| **Bulk Operations** | Массовые действия с несколькими пользователями | `POST /admin/users/bulk-action` | ⏳ Post-MVP |

#### Страница: User List (`/admin/users`)

**Компоненты:**
- Таблица с колонками: Email, Username, Status, Last Login, Actions
- Фильтры: Status (active/inactive/suspended/deleted), Date Range
- Поиск: по email или username
- Пагинация: 20 элементов на странице
- Действия: View Details, Reset Password, Block, Delete

**Интерактивность:**
- Debounced поиск с автозаполнением
- Сортировка по любому полю
- Экспорт в CSV (future)

#### Страница: User Details (`/admin/users/[id]`)

**Информация:**
- Базовые данные: email, username, статус, роль
- Профиль: имя, фамилия, avatar
- История логинов: список последних 10 логинов с IP, User Agent, время
- Активные сессии: таблица с опцией завершить сессию
- Проекты: список проектов пользователя
- Деятельность: график активности за последний месяц

**Действия:**
- Reset Password (отправить email с ссылкой)
- Block/Unblock User
- Delete User (soft delete)
- View Audit Log пользователя

### 2. LLM Providers Management

Управление LLM провайдерами (OpenAI, Anthropic, etc.) с конфигурацией и мониторингом.

#### Функции

| Функция | Описание | API Endpoint | Статус |
|---------|---------|--------------|--------|
| **Providers List** | Список всех LLM провайдеров с статусом | `GET /admin/llm-providers` | ✅ MVP |
| **Provider Details** | Полная информация о провайдере | `GET /admin/llm-providers/{id}` | ✅ MVP |
| **Create/Edit Provider** | Добавление и редактирование провайдера | `POST/PATCH /admin/llm-providers` | ✅ MVP |
| **Test Provider** | Тестирование подключения к провайдеру | `POST /admin/llm-providers/{id}/test` | ✅ MVP |
| **Usage Statistics** | Статистика использования по провайдерам | `GET /admin/llm-providers/{id}/usage` | ✅ MVP |
| **Model Management** | Управление моделями провайдера | `GET/POST /admin/llm-providers/{id}/models` | ⏳ Post-MVP |

#### Страница: LLM Providers List (`/admin/llm-providers`)

**Компоненты:**
- Таблица провайдеров: Name, Type (OpenAI/Anthropic), Status, Enabled Models, Cost/day, Last Tested
- Фильтры: Status (active/inactive/testing), Type
- Действия: View Details, Edit, Test, Delete

**Метрики:**
- Общие затраты по всем провайдерам (за день/неделю/месяц)
- Процент использования токенов (для лимитированных провайдеров)

#### Страница: Provider Details (`/admin/llm-providers/[id]`)

**Информация:**
- Базовые данные: name, type, status, API key (masked)
- Конфигурация: параметры подключения, модели
- Статистика за 30 дней: токены использованные, количество запросов, стоимость
- История тестов: успешные/неудачные попытки подключения

**Действия:**
- Edit Configuration
- Test Connection (отправляет тестовый запрос)
- Enable/Disable
- View Models
- Delete Provider

### 3. Dashboard & Analytics

Система мониторинга и аналитики состояния платформы.

#### Страница: Dashboard (`/admin/dashboard`)

**Компоненты:**

1. **Overview Cards** (4 карточки):
   - Active Users (текущее значение + % за день)
   - Active Projects (текущее значение + % за день)
   - Daily LLM Requests (текущее значение + % за день)
   - System Health (статус всех микросервисов)

2. **Usage Charts** (6-часовой интервал):
   - API Requests Over Time (линейный график)
   - Tokens Used by Provider (столбчатая диаграмма)
   - User Activity (тепловая карта по времени)
   - Cost Distribution (круговая диаграмма)

3. **Service Health** (компонент):
   - codelab-auth-service: status, latency, uptime %
   - codelab-core-service: status, latency, uptime %
   - Database: latency, size
   - Cache (Redis): hit rate, memory used

4. **Recent Events** (таблица):
   - Последние 5 значимых событий (созданы пользователи, провайдеры отключены, критические ошибки)
   - Ссылки на детали в Audit Log

#### Функции аналитики

| Функция | Описание | API Endpoint | Статус |
|---------|---------|--------------|--------|
| **System Overview** | Активные пользователи, проекты, статус сервисов | `GET /admin/dashboard/stats` | ✅ MVP |
| **Usage Metrics** | Графики использования, токены, запросы | `GET /admin/dashboard/usage` | ✅ MVP |
| **Cost Analytics** | Затраты на LLM за период | `GET /admin/dashboard/costs` | ✅ MVP |
| **Health Status** | Latency и uptime микросервисов | `GET /admin/health/services` | ✅ MVP |

### 4. Audit Log

Журнал всех действий пользователей и системы.

#### Страница: Audit Log (`/admin/audit-log`)

**Таблица:**
- Колонки: Timestamp, Actor (email), Action, Resource Type, Details, IP Address, Status
- Фильтры: Action type (create/update/delete), Resource type, Status, Date range, Actor
- Поиск: по описанию действия или email пользователя
- Пагинация: 50 элементов на странице

**Действия:**
- View Event Details (в модальном окне)
- Export to JSON (за выбранный период)

#### Функции

| Функция | Описание | API Endpoint | Статус |
|---------|---------|--------------|--------|
| **Event Logging** | Логирование всех действий администраторов | `POST /admin/events` | ✅ MVP |
| **Event Search** | Поиск и фильтрация событий | `GET /admin/audit-log` | ✅ MVP |
| **Security Events** | Специальная категория security-related событий | `GET /admin/events/security` | ✅ MVP |
| **Event Details** | Полная информация о событии (с payload) | `GET /admin/audit-log/{id}` | ✅ MVP |

#### Типы событий

```
USER_MANAGEMENT:
  - user.created
  - user.updated
  - user.deleted
  - user.password_reset
  - user.status_changed
  - user.session_terminated

LLM_PROVIDER:
  - provider.created
  - provider.updated
  - provider.deleted
  - provider.tested
  - provider.enabled
  - provider.disabled

SYSTEM:
  - config.updated
  - email_settings.changed
  - rate_limit.changed

SECURITY:
  - admin.login
  - admin.login_failed
  - token.revoked
  - unauthorized_access_attempt
```

### 5. System Configuration

Управление настройками системы.

#### Страница: Settings (`/admin/settings`)

**Разделы:**

1. **Rate Limiting**
   - Лимит запросов на пользователя (default: 1000/час)
   - Лимит на LLM провайдер (default: 10000/день)
   - Окно скольжения (default: 1 час)

2. **Email Settings**
   - SMTP host, port, username, password
   - From email, From name
   - Тест отправки (send test email)

3. **Logging Policy**
   - Retention period (default: 90 дней)
   - Log level (debug/info/warning/error)
   - Audit log archival

4. **Feature Flags** (future)
   - Enable/disable experimental features

#### Функции

| Функция | Описание | API Endpoint | Статус |
|---------|---------|--------------|--------|
| **Get Settings** | Получить текущие настройки | `GET /admin/settings` | ✅ MVP |
| **Update Settings** | Обновить настройки системы | `PATCH /admin/settings` | ✅ MVP |
| **Test Email** | Тестовая отправка email | `POST /admin/settings/email/test` | ✅ MVP |

---

## 🔐 Аутентификация и авторизация

### Аутентификация

**Механизм:** OAuth2 с JWT Bearer Token

**Flow:**
1. Пользователь открывает `/login`
2. Перенаправляется на codelab-auth-service
3. Вводит учетные данные
4. Получает `access_token` и `refresh_token`
5. Токены сохраняются в HttpOnly cookies (для XSS защиты)

**Требования:**
- `access_token`: JWT с RS256 подписью, expires in 15 minutes
- `refresh_token`: Refresh token, expires in 7 days
- Автоматическое обновление access_token через refresh_token
- Логаут: удаление токенов и очистка cookies

### Авторизация

**Model:** Role-Based Access Control (RBAC)

**Роли:**
- `system_admin` — полный доступ ко всем функциям
- `audit_viewer` — только просмотр Audit Log
- `user_manager` — управление пользователями
- `llm_manager` — управление LLM провайдерами
- `finance_viewer` — просмотр analytics и costs

**Проверка:**
- На уровне middleware: блокировка неавторизованного доступа
- На уровне компонентов: скрытие недоступного UI
- На уровне API: валидация прав доступа на backend

### Требуемые Scopes

```
admin:read      — чтение данных администратора (GET, HEAD)
admin:write     — запись данных (POST, PATCH, DELETE)
admin:audit     — доступ к audit log
admin:users     — управление пользователями
admin:llm       — управление LLM провайдерами
admin:config    — управление конфигурацией системы
```

---

## 📦 Управление состоянием

### React Query (TanStack Query)

**Использование:**
- Кэширование данных с автоматической синхронизацией
- Фоновое обновление (`refetchInterval`)
- Управление ошибками и retry логика
- Оптимистичные обновления для быстрого UI

**Ключевые Query Keys:**
```typescript
// Users
['users', { page: 1, limit: 20, status: 'active' }]
['user', userId]
['user', userId, 'sessions']

// LLM Providers
['llm-providers']
['llm-provider', providerId]
['llm-provider', providerId, 'usage']

// Dashboard
['dashboard', 'stats']
['dashboard', 'usage']
['dashboard', 'costs']

// Audit Log
['audit-log', { page: 1, limit: 50 }]
```

**Mutations:**
- Reset Password
- Update User Status
- Create/Update/Delete LLM Provider
- Update Settings

### Локальное состояние (React State)

- Состояние UI компонентов (модальные окна, collapse)
- Фильтры и параметры поиска (в URL или localStorage)
- Форм-состояние (использовать React Hook Form)

### Server State

- Все данные о пользователях, провайдерах, audit events
- Управляется через React Query

---

## 🎨 UI/UX требования

### Design System

**Компонент Library:** Ant Design 5
- Следовать Ant Design design principles
- Использовать встроенные компоненты: Table, Form, Modal, Button, Card, Layout
- Применять настройки темы (light/dark mode в future)

### Layout

**Admin Shell:**
- Header: Logo, Navigation, User Menu
- Sidebar: Navigation menu с основными разделами
  - Dashboard
  - Users
  - LLM Providers
  - Audit Log
  - Settings
- Main Content: Динамическая область для страниц
- Footer: Copyright, версия приложения

### Компоненты

**Переиспользуемые:**
- `DataTable` — таблица с фильтрацией, сортировкой, пагинацией
- `SearchForm` — поиск с debouncing
- `FilterPanel` — боковая панель фильтров
- `StatusBadge` — отображение статуса (active/inactive/error)
- `ActionButtons` — кнопки действий (Edit, Delete, View)
- `Charts` — графики для аналитики (recharts или echarts)
- `LoadingState` — skeleton screens или spinners
- `EmptyState` — сообщение когда нет данных
- `ErrorBoundary` — обработка ошибок компонентов

### Accessibility

**Требования WCAG 2.1 AA:**
- Все интерактивные элементы должны быть доступны с клавиатуры
- Правильная семантика HTML (aria labels, roles)
- Контраст текста минимум 4.5:1 для основного текста
- Фокус состояние видимо на всех элементах

### Responsive Design

- Desktop first (минимум 1024x768)
- Поддержка планшетов (768px+)
- Мобильные (future) — базовая функциональность

---

## 🛡️ Безопасность

### Аутентификация

- JWT Bearer Token (RS256) из codelab-auth-service
- Refresh token для автоматического обновления access_token
- HttpOnly cookies для хранения токенов (XSS защита)
- Secure флаг для cookies в production (HTTPS only)
- SameSite=Strict для CSRF защиты

### Авторизация

- Role-Based Access Control (RBAC) на backend
- Middleware проверка аутентификации на каждом запросе
- Скрытие недоступного UI компонентов для непривилегированных пользователей

### Audit & Compliance

- Все действия администраторов логируются с timestamp, user_id, IP, User Agent
- API ключи НИКОГДА не логируются в UI или audit log
- Sensitive данные (пароли, private keys) не отображаются в UI
- Masked отображение API ключей (первые 4 и последние 4 символа)

### Protection

- **CSRF**: SameSite cookies, CSRF tokens в POST/PATCH/DELETE запросах
- **XSS**: React автоматический escaping, Content Security Policy заголовки
- **Input Validation**: Zod schemas для всех форм и API параметров
- **Rate Limiting**: На уровне API (backend), на frontend — debouncing
- **HTTPS**: Обязательное в production

### API Security Headers

Требуемые заголовки в responses:
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline';
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

---

## ⚡ Производительность

### Оптимизация

**Page Load:**
- Целевое время первого контентного paint (FCP): < 1.5s
- Целевое время до interactive (TTI): < 2s
- Целевое время до полной загрузки: < 3s

**API Performance:**
- Целевой response time: < 500ms (p95)
- Использование pagination для больших dataset
- Кэширование через React Query

**Frontend Optimization:**
- Code splitting: каждая страница в отдельном bundle
- Lazy loading компонентов
- Минимизация JavaScript bundle size
- Image optimization (next/image)

### Кэширование

**React Query:**
- Default cache time: 5 минут
- Refetch on window focus
- Background refetch каждые 15 минут

**HTTP Caching:**
- ETag для GET запросов
- Cache-Control заголовки для статических ресурсов

### Мониторинг производительности

- Использовать Web Vitals для мониторинга
- Логирование медленных API запросов (> 1s)
- Error rate monitoring

---

## 🧪 Тестирование

### Unit Tests

**Coverage:** Минимум 70% кода

- Utilities функции
- Validation schemas (Zod)
- API client functions
- React hooks

**Framework:** Jest + React Testing Library

**Example:**
```typescript
describe('useUsers', () => {
  it('should fetch users with filters', async () => {
    const { result } = renderHook(() => useUsers({ status: 'active' }));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toHaveLength(10);
  });
});
```

### Integration Tests

- API client integration с mock servers
- React Query integration с реальными API
- Form submission flows

**Framework:** Jest + MSW (Mock Service Worker)

### E2E Tests

**Сценарии:**
1. Admin login → view users list → open user details
2. Admin login → create LLM provider → test connection
3. Admin login → search audit log → view event details
4. Admin login → update settings → verify changes applied

**Framework:** Playwright или Cypress

**Coverage:** 5+ user journeys

---

## 📊 Структура проекта

```
codelab-admin-frontend/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── admin/
│   │   ├── layout.tsx          (Protected layout)
│   │   ├── page.tsx            (Dashboard)
│   │   ├── users/
│   │   │   ├── page.tsx        (User List)
│   │   │   └── [id]/
│   │   │       └── page.tsx    (User Details)
│   │   ├── llm-providers/
│   │   │   ├── page.tsx        (Providers List)
│   │   │   └── [id]/
│   │   │       └── page.tsx    (Provider Details)
│   │   ├── audit-log/
│   │   │   └── page.tsx        (Audit Log)
│   │   └── settings/
│   │       └── page.tsx        (Settings)
│   ├── layout.tsx              (Root layout)
│   ├── page.tsx                (Landing)
│   └── globals.css
├── components/
│   ├── layout/
│   │   ├── admin-shell.tsx
│   │   ├── sidebar.tsx
│   │   └── header.tsx
│   ├── tables/
│   │   ├── users-table.tsx
│   │   ├── providers-table.tsx
│   │   └── audit-table.tsx
│   ├── forms/
│   │   ├── user-form.tsx
│   │   ├── provider-form.tsx
│   │   └── settings-form.tsx
│   ├── charts/
│   │   ├── usage-chart.tsx
│   │   ├── cost-chart.tsx
│   │   └── health-chart.tsx
│   └── common/
│       ├── status-badge.tsx
│       ├── action-buttons.tsx
│       └── error-boundary.tsx
├── lib/
│   ├── api/
│   │   ├── http-client.ts      (Base HTTP layer with auth)
│   │   ├── auth-client.ts      (User management endpoints)
│   │   ├── core-client.ts      (LLM, audit endpoints)
│   │   └── types.ts            (API response types)
│   ├── hooks/
│   │   ├── useAuth.ts          (Auth state hook)
│   │   ├── useUsers.ts         (Users query hook)
│   │   ├── useProviders.ts     (Providers query hook)
│   │   └── useAuditLog.ts      (Audit log query hook)
│   ├── types.ts                (TypeScript interfaces)
│   ├── schemas.ts              (Zod validation schemas)
│   ├── utils.ts                (Helper functions)
│   └── constants.ts            (App constants)
├── middleware.ts               (Route protection, auth checks)
├── next.config.mjs             (Next.js configuration)
├── tsconfig.json               (TypeScript configuration)
├── package.json
└── openspec/
    ├── config.yaml
    └── specs/
        ├── admin-frontend-specification.md (this file)
        ├── api-integration.md
        ├── components-library.md
        └── security.md
```

---

## 🚀 Развертывание

### Environment Variables

```env
# API URLs
NEXT_PUBLIC_API_URL=http://core-service:8001
NEXT_PUBLIC_AUTH_URL=http://auth-service:8003

# Optional
NEXT_PUBLIC_LOG_LEVEL=info
NODE_ENV=production
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3010
CMD ["npm", "start"]
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: admin-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: admin-frontend
  template:
    metadata:
      labels:
        app: admin-frontend
    spec:
      containers:
      - name: admin-frontend
        image: codelab/admin-frontend:latest
        ports:
        - containerPort: 3010
        env:
        - name: NEXT_PUBLIC_API_URL
          value: http://core-service:8001
        - name: NEXT_PUBLIC_AUTH_URL
          value: http://auth-service:8003
        livenessProbe:
          httpGet:
            path: /
            port: 3010
          initialDelaySeconds: 30
          periodSeconds: 10
```

### CI/CD Pipeline

```
1. Build: npm ci && npm run build
2. Test: npm test (unit + integration)
3. Lint: npm run lint
4. Build Docker image
5. Push to registry
6. Deploy to Kubernetes
```

---

## ✅ Success Criteria

### Функциональные критерии

- ✅ Все 5 модулей MVP полностью функциональны
- ✅ Все API endpoints интегрированы и протестированы
- ✅ Все пользовательские сценарии протестированы
- ✅ Документация полная с примерами использования

### Нефункциональные критерии

- ✅ **Performance**: Page load < 2s, API response < 500ms (p95)
- ✅ **Security**: Все требования безопасности выполнены
- ✅ **Accessibility**: WCAG 2.1 AA compliance
- ✅ **Browser support**: Chrome, Firefox, Safari последних версий
- ✅ **Code Quality**: TypeScript strict mode, Zod validation, ESLint rules
- ✅ **Test Coverage**: Минимум 70% coverage для unit tests

---

## 📅 Roadmap

### Phase 1: MVP (Current)
- User Management (list, details, actions)
- LLM Providers (CRUD, testing, stats)
- Dashboard (overview, metrics)
- Audit Log (basic logging, search)
- Settings (rate limiting, email)
- Deployment to staging

### Phase 2: Enhancement (Post-MVP)
- Approvals Management (queue, bulk actions)
- Granular Role-Based Access Control
- Real-time Updates (WebSocket)
- Advanced Analytics (cost forecasting)
- Bulk Operations (массовые действия)
- Dark mode support

### Phase 3: Advanced (Future)
- Custom Reports Builder
- Integration with monitoring tools (Prometheus, Grafana)
- Slack/Email notifications for critical events
- Two-Factor Authentication (2FA)
- Mobile application

---

## 📚 Ссылки на другие спецификации

- [`api-integration.md`](api-integration.md) — Детальная спецификация API интеграции
- [`components-library.md`](components-library.md) — Библиотека переиспользуемых компонентов
- [`security.md`](security.md) — Требования и best practices безопасности

---

## 📝 История изменений

| Версия | Дата | Автор | Изменения |
|--------|------|-------|-----------|
| 1.0.0 | 4 апреля 2026 | Architect | Начальная версия OpenSpec спецификации |

---

## 🔗 Ссылки на связанные документы

- Проект: [`codelab-admin-frontend/README.md`](../../README.md)
- Auth Service: [`codelab-auth-service/docs/TECHNICAL_SPECIFICATION.md`](../../codelab-auth-service/docs/TECHNICAL_SPECIFICATION.md)
- Core Service: [`codelab-core-service/openspec/config.yaml`](../../codelab-core-service/openspec/config.yaml)
