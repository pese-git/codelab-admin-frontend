# API Integration Guide - codelab-auth-service

**Дата:** 6 апреля 2026  
**Версия:** 1.0.0  
**Статус:** ✅ Готово к использованию

---

## 📋 Обзор

Admin Frontend интегрирован с реальным User Management API [`codelab-auth-service`](../../../codelab-auth-service). Все операции с пользователями теперь выполняются через реальный API вместо mock данных.

### Архитектура интеграции

```
┌─────────────────────────────────────┐
│   codelab-admin-frontend            │
├─────────────────────────────────────┤
│  useUsers hooks                     │
│  (lib/hooks/useUsers.ts)            │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│  Auth Service Client                │
│  (lib/api/auth-service-client.ts)   │
├─────────────────────────────────────┤
│  • Transform API response format     │
│  • Handle errors                    │
│  • Add auth headers                 │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│  HTTP Client (fetch)                │
├─────────────────────────────────────┤
│  • Credentials: include             │
│  • Timeout: 30s                     │
│  • Content-Type: application/json   │
└──────────┬──────────────────────────┘
           │
           ▼
┌─────────────────────────────────────┐
│  codelab-auth-service               │
│  POST /api/v1/auth/admin/users...   │
│  (port 8000)                        │
└─────────────────────────────────────┘
```

---

## 🔧 Настройка Environment Variables

### Файл: `.env.local`

```env
# JWT Configuration
NEXT_PUBLIC_JWT_ISSUER=http://localhost:8000
NEXT_PUBLIC_JWT_AUDIENCE=codelab-api
NEXT_PUBLIC_JWKS_URL=http://localhost:8000/.well-known/jwks.json

# Auth Service URL (по умолчанию используется реальный API)
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:8000

# Core Service URL (если требуется)
NEXT_PUBLIC_CORE_SERVICE_URL=http://localhost:8001

# API timeout (миллисекунды)
NEXT_PUBLIC_API_TIMEOUT=30000

# MSW Configuration (использовать mock API)
# Установите в 'true' только для разработки с mock данными
NEXT_PUBLIC_ENABLE_MSW=false
```

### Переменные

| Переменная | Значение | Описание |
|-----------|---------|---------|
| `NEXT_PUBLIC_JWT_ISSUER` | `http://localhost:8000` | JWT issuer (обычно URL auth-service) |
| `NEXT_PUBLIC_JWT_AUDIENCE` | `codelab-api` | JWT audience claim |
| `NEXT_PUBLIC_JWKS_URL` | `http://localhost:8000/.well-known/jwks.json` | URL для получения JSON Web Key Set |
| `NEXT_PUBLIC_AUTH_SERVICE_URL` | `http://localhost:8000` | URL сервиса авторизации с User Management API |
| `NEXT_PUBLIC_CORE_SERVICE_URL` | `http://localhost:8001` | URL основного сервиса |
| `NEXT_PUBLIC_API_TIMEOUT` | `30000` | Таймаут API запросов в миллисекундах |
| `NEXT_PUBLIC_ENABLE_MSW` | `false` | Включить Mock Service Worker (`true`/`false`) |

---

## 🚀 Запуск интеграции

### 1. Проверить, что Auth Service работает

```bash
# В отдельном терминале запустить auth-service
cd codelab-auth-service
docker-compose up
```

**Проверить:**
```bash
curl http://localhost:8000/api/health
# Ответ: {"status": "ok"}
```

### 2. Настроить Frontend

```bash
# Убедиться что в .env.local установлены правильные переменные
cat codelab-admin-frontend/.env.local

# NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:8000
# NEXT_PUBLIC_ENABLE_MSW=false
```

### 3. Запустить Frontend

```bash
cd codelab-admin-frontend
npm install
npm run dev
```

Frontend будет доступен на `http://localhost:3000`

### 4. Тестировать интеграцию

#### Способ 1: Через UI

1. Открыть `http://localhost:3000/admin/users`
2. Открыть Developer Tools → Network tab
3. Проверить:
   - ✅ Запросы идут на `http://localhost:8000/api/v1/auth/admin/users`
   - ✅ Статус ответа `200 OK`
   - ✅ Данные загружаются правильно

#### Способ 2: Через Console

```javascript
// В Developer Tools → Console
await fetch('http://localhost:8000/api/v1/auth/admin/users', {
  credentials: 'include',
  headers: { 'Authorization': 'Bearer <your_token>' }
})
.then(r => r.json())
.then(d => console.log(d))
```

---

## 🔀 Переключение между Mock API и Real API

### Использовать Real API (по умолчанию)

```bash
# .env.local
NEXT_PUBLIC_ENABLE_MSW=false
```

Все запросы идут на реальный Auth Service (http://localhost:8000)

### Использовать Mock API

```bash
# .env.local
NEXT_PUBLIC_ENABLE_MSW=true
```

Все запросы перехватываются MSW из [`tests/mocks/users-handlers.ts`](../tests/mocks/users-handlers.ts)

**⚠️ Важно:** Mock API используется только для разработки и тестирования. Для production всегда используйте реальный API.

---

## 📂 Структура файлов интеграции

```
codelab-admin-frontend/
├── lib/
│   ├── api/
│   │   ├── auth-service-client.ts    ✨ Основной API client
│   │   ├── types.ts                  - Типы данных
│   │   └── types/index.ts            - Расширенные типы
│   ├── hooks/
│   │   └── useUsers.ts               ✨ React hooks для API
│   ├── mocks/
│   │   └── browser.ts                ✨ MSW конфигурация
│   └── ...
├── app/
│   ├── providers.tsx                 ✨ Инициализация MSW
│   └── ...
├── .env.local                        ✨ Env переменные
├── .env.example                      ✨ Example конфиг
└── next.config.mjs                   ✨ Rewrites для прокси
```

**✨** - Файлы, созданные/обновленные для интеграции

---

## 🔐 API Endpoints

Auth Service предоставляет следующие endpoints для управления пользователями:

### Получить список пользователей

```
GET /api/v1/auth/admin/users
```

**Параметры:**
```typescript
{
  skip?: number;        // Offset для пагинации (по умолчанию 0)
  limit?: number;       // Количество результатов (по умолчанию 10)
  search?: string;      // Поиск по email, username
  role?: string;        // Фильтр по роли
  is_active?: boolean;  // Фильтр по активности
}
```

**Ответ:**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "username": "username",
      "is_active": true,
      "roles": [{"id": "uuid", "name": "user"}],
      "created_at": "2026-04-06T10:00:00Z",
      "updated_at": "2026-04-06T10:00:00Z"
    }
  ],
  "total": 100,
  "limit": 10,
  "offset": 0
}
```

### Получить пользователя

```
GET /api/v1/auth/admin/users/{id}
```

### Создать пользователя

```
POST /api/v1/auth/admin/users
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "SecurePass123!",
  "full_name": "Full Name",
  "roles": ["role_id"]
}
```

### Обновить пользователя

```
PUT /api/v1/auth/admin/users/{id}
Content-Type: application/json

{
  "email": "newemail@example.com",
  "is_active": true
}
```

### Удалить пользователя

```
DELETE /api/v1/auth/admin/users/{id}
```

### Сбросить пароль

```
POST /api/v1/auth/admin/users/{id}/reset-password
Content-Type: application/json

{
  "new_password": "NewSecurePass123!"
}
```

### Заблокировать / Разблокировать

```
POST /api/v1/auth/admin/users/{id}/block
POST /api/v1/auth/admin/users/{id}/unblock
```

Полная документация: [`codelab-auth-service/docs/USER_MANAGEMENT_API_IMPLEMENTATION.md`](../../../codelab-auth-service/docs/USER_MANAGEMENT_API_IMPLEMENTATION.md)

---

## 🛠️ Использование в компонентах

### Пример: Получить список пользователей

```typescript
import { useUsers } from '@/lib/hooks/useUsers';

export function UsersList() {
  const { data, isLoading, error } = useUsers({
    page: 1,
    limit: 10,
    search: 'john',
  });

  if (isLoading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error.message}</div>;

  return (
    <ul>
      {data?.data.map(user => (
        <li key={user.id}>{user.email}</li>
      ))}
    </ul>
  );
}
```

### Пример: Создать пользователя

```typescript
import { useCreateUser } from '@/lib/hooks/useUsers';

export function CreateUserForm() {
  const { mutate: createUser, isPending } = useCreateUser();

  const handleSubmit = (formData) => {
    createUser(
      {
        email: formData.email,
        username: formData.username,
        password: formData.password,
        full_name: formData.fullName,
      },
      {
        onSuccess: () => {
          console.log('User created successfully');
        },
        onError: (error) => {
          console.error('Failed to create user:', error);
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={isPending}>
        {isPending ? 'Creating...' : 'Create'}
      </button>
    </form>
  );
}
```

---

## 🐛 Troubleshooting

### Ошибка: "Failed to fetch users"

**Причина:** Auth Service не запущен или недоступен

**Решение:**
```bash
# Проверить что Auth Service работает
curl http://localhost:8000/api/health

# Если не работает, запустить
cd codelab-auth-service
docker-compose up
```

### Ошибка: 401 Unauthorized

**Причина:** Отсутствует или невалидный JWT токен

**Решение:**
1. Убедиться что вы авторизованы
2. Проверить что токен передается в заголовке `Authorization: Bearer <token>`
3. Проверить срок действия токена

### Ошибка: 403 Forbidden

**Причина:** Пользователь не имеет роли `admin`

**Решение:**
- Все операции с пользователями требуют роль `admin` в JWT токене

### Запросы идут на mock API вместо реального

**Причина:** `NEXT_PUBLIC_ENABLE_MSW=true` в .env.local

**Решение:**
```bash
# .env.local
NEXT_PUBLIC_ENABLE_MSW=false
# Перезапустить dev server
npm run dev
```

### CORS ошибки

**Причина:** Browser блокирует запросы с других доменов

**Решение:**
- Frontend должен быть на том же хосте и портурте как Auth Service (для production)
- Для разработки используются rewrites в `next.config.mjs` для проксирования запросов

---

## 📝 Логирование

Все API операции логируются в console:

```javascript
[authServiceClient] GET http://localhost:8000/api/v1/auth/admin/users
[authServiceClient] Response: {users: [...], total: 100, ...}
[useUsers] Fetching users from Auth Service {params: {...}, skip: 0, limit: 10}
[useUsers] Received data: {data: [...], pagination: {...}}
```

Для отключения логирования отредактируйте [`lib/api/auth-service-client.ts`](../lib/api/auth-service-client.ts) и удалите `console.log()` вызовы.

---

## 🔐 JWT Configuration

### Environment Variables

JWT валидация использует следующие переменные окружения:

- **`NEXT_PUBLIC_JWT_ISSUER`** - JWT issuer (обычно URL auth-service)
  - Default: `http://localhost:8000`
  - Должна совпадать с тем, что отправляет auth-service в JWT токене

- **`NEXT_PUBLIC_JWT_AUDIENCE`** - JWT audience claim
  - Default: `codelab-api`
  - Должна совпадать с аудиторией в JWT токене

- **`NEXT_PUBLIC_JWKS_URL`** - URL для получения JSON Web Key Set
  - Default: `http://localhost:8000/.well-known/jwks.json`
  - Используется для валидации подписи JWT токенов

### Кодовые файлы

- [`middleware.ts`](../middleware.ts) - JWT валидация для protected routes
- [`lib/auth/jwks.ts`](../lib/auth/jwks.ts) - JWKS fetching и кэширование
- [`lib/config/env.ts`](../lib/config/env.ts) - Централизованная конфигурация

### Troubleshooting JWT

Если получаете ошибку **"Expected 200 OK from the JSON Web Key Set HTTP response"**:

1. **Проверить что auth-service запущен:**
   ```bash
   curl http://localhost:8000/api/health
   # Ответ: {"status": "ok"}
   ```

2. **Проверить что JWKS endpoint доступен:**
   ```bash
   curl http://localhost:8000/.well-known/jwks.json
   # Должен вернуть JSON с публичными ключами
   ```

3. **Проверить что issuer и audience совпадают:**
   ```bash
   # Декодировать JWT токен и проверить claims
   # Используй https://jwt.io или
   npm install -g jwt-cli
   jwt-cli decode <YOUR_TOKEN>
   ```

4. **Проверить env переменные в .env.local:**
   ```bash
   cat codelab-admin-frontend/.env.local | grep JWT
   # NEXT_PUBLIC_JWT_ISSUER=http://localhost:8000
   # NEXT_PUBLIC_JWT_AUDIENCE=codelab-api
   # NEXT_PUBLIC_JWKS_URL=http://localhost:8000/.well-known/jwks.json
   ```

5. **Проверить логи в консоли сервера:**
   ```bash
   # В middleware.ts логируются ошибки валидации
   # Посмотрите браузерные логи (F12 → Console)
   ```

---

## ✅ Проверка успешной интеграции

После выполнения всех шагов проверить:

- [ ] Auth Service запущен на `http://localhost:8000`
- [ ] Frontend запущен на `http://localhost:3000`
- [ ] `.env.local` содержит правильные переменные
- [ ] В Developer Tools → Network видны запросы к `/api/v1/auth/admin/users`
- [ ] Список пользователей загружается без ошибок
- [ ] Можно создавать, обновлять, удалять пользователей
- [ ] `NEXT_PUBLIC_ENABLE_MSW=false` в .env.local

---

## 📞 Помощь

Если возникают проблемы:

1. Проверить логи в console (F12)
2. Проверить Network tab в DevTools
3. Убедиться что все сервисы запущены
4. Прочитать полную документацию Auth Service: [`USER_MANAGEMENT_API_IMPLEMENTATION.md`](../../../codelab-auth-service/docs/USER_MANAGEMENT_API_IMPLEMENTATION.md)
