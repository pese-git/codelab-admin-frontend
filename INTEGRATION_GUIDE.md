# Руководство по интеграции с codelab-auth-service

## Обзор

Приложение поддерживает два режима работы:
1. **MSW режим** - использует mock данные (для разработки UI)
2. **API режим** - использует реальный `codelab-auth-service` (для интеграционного тестирования)

## Переключение между режимами

### Режим 1: MSW (Mock Service Worker)

Используется для быстрой разработки UI без зависимости от backend.

**Настройка:**
```bash
# В файле .env.local
NEXT_PUBLIC_USE_MSW=true
```

**Что происходит:**
- MSW перехватывает все API запросы в браузере
- Возвращаются mock данные из `tests/mocks/users-handlers.ts`
- Backend не требуется

**Когда использовать:**
- ✅ Разработка UI компонентов
- ✅ Тестирование фронтенда
- ✅ Демонстрация функционала
- ❌ Интеграционное тестирование

### Режим 2: Real API (codelab-auth-service)

Используется для интеграции с реальным backend.

**Настройка:**
```bash
# В файле .env.local
NEXT_PUBLIC_USE_MSW=false
AUTH_SERVICE_API_URL=http://localhost:8003/api/v1/auth
```

**Что происходит:**
- MSW отключен
- Запросы идут через Next.js API routes (`app/api/admin/users/*`)
- API routes проксируют запросы к `codelab-auth-service`
- Требуется авторизация (JWT токен)

**Когда использовать:**
- ✅ Интеграционное тестирование
- ✅ E2E тестирование
- ✅ Production режим
- ❌ Разработка UI без backend

## Пошаговая инструкция для интеграции

### Шаг 1: Запустите codelab-auth-service

```bash
# В корне проекта
cd codelab-auth-service
docker-compose up -d
```

Проверьте что сервис запущен:
```bash
curl http://localhost:8003/health
```

### Шаг 2: Создайте .env.local

```bash
cd codelab-admin-frontend
cp .env.local.example .env.local
```

Отредактируйте `.env.local`:
```env
# Отключаем MSW для использования реального API
NEXT_PUBLIC_USE_MSW=false

# URL auth service
AUTH_SERVICE_URL=http://localhost:8003
AUTH_SERVICE_API_URL=http://localhost:8003/api/v1/auth

# URL приложения
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Шаг 3: Перезапустите dev сервер

```bash
# Остановите текущий сервер (Ctrl+C)
npm run dev
```

### Шаг 4: Авторизуйтесь

1. Откройте `http://localhost:3000`
2. Вы будете перенаправлены на `/login`
3. Введите credentials (из вашего auth service)
4. После успешной авторизации откроется `/admin/dashboard`

### Шаг 5: Проверьте список пользователей

1. Перейдите на `http://localhost:3000/admin/users`
2. Откройте DevTools → Console
3. Вы должны увидеть:
   ```
   [MSW] Mocking disabled - using real API
   [useUsers] Fetching users from: /api/admin/users?page=1&limit=10
   [API Proxy] Forwarding request to: http://localhost:8003/api/v1/auth/admin/users?page=1&limit=10
   [API Proxy] Received data from auth service: {...}
   [useUsers] Response status: 200
   [useUsers] Received data: {...}
   ```

## Архитектура API Proxy

### Схема запросов

```
Frontend (Browser)
    ↓ fetch('/api/admin/users')
Next.js API Route (/app/api/admin/users/route.ts)
    ↓ fetch('http://localhost:8003/api/v1/auth/admin/users')
codelab-auth-service
    ↓ response
Next.js API Route
    ↓ response
Frontend (Browser)
```

### Зачем нужен API Proxy?

1. **CORS** - избегаем проблем с CORS при запросах к другому домену
2. **Безопасность** - токены передаются через HttpOnly cookies
3. **Единообразие** - один API endpoint для фронтенда
4. **Логирование** - централизованное логирование запросов

## API Routes

Созданные API routes для проксирования:

### Users Management
- `GET /api/admin/users` → `GET /api/v1/auth/admin/users`
- `POST /api/admin/users` → `POST /api/v1/auth/admin/users`
- `GET /api/admin/users/[id]` → `GET /api/v1/auth/admin/users/[id]`
- `PUT /api/admin/users/[id]` → `PUT /api/v1/auth/admin/users/[id]`
- `DELETE /api/admin/users/[id]` → `DELETE /api/v1/auth/admin/users/[id]`

### User Actions
- `POST /api/admin/users/[id]/reset-password` → `POST /api/v1/auth/admin/users/[id]/reset-password`
- `POST /api/admin/users/[id]/block` → `POST /api/v1/auth/admin/users/[id]/block`
- `POST /api/admin/users/[id]/unblock` → `POST /api/v1/auth/admin/users/[id]/unblock`

## Авторизация

### Как работает авторизация

1. **Login** - пользователь вводит credentials на `/login`
2. **Token** - получаем JWT токен от auth service
3. **Session** - сохраняем токен в HttpOnly cookie через `/api/auth/session`
4. **Requests** - все запросы автоматически включают токен из cookie

### API Client

Создан утилитный модуль `lib/utils/api-client.ts`:

```typescript
import { authorizedFetch } from '@/lib/utils/api-client';

// Автоматически добавляет Authorization header
const response = await authorizedFetch('/api/admin/users');
```

### Получение токена

Токен извлекается из cookies:
```typescript
function getAuthToken(): string | null {
  const cookies = document.cookie.split(';');
  const tokenCookie = cookies.find(c => c.trim().startsWith('auth_token='));
  return tokenCookie ? tokenCookie.split('=')[1] : null;
}
```

## Troubleshooting

### Проблема: 401 Unauthorized

**Причина:** Токен отсутствует или истек

**Решение:**
1. Проверьте что вы авторизованы
2. Откройте DevTools → Application → Cookies
3. Проверьте наличие `auth_token` cookie
4. Если токен истек - перелогиньтесь

### Проблема: 404 Not Found

**Причина:** Auth service не запущен или неправильный URL

**Решение:**
1. Проверьте что auth service запущен:
   ```bash
   curl http://localhost:8003/health
   ```
2. Проверьте `AUTH_SERVICE_API_URL` в `.env.local`
3. Проверьте логи в консоли:
   ```
   [API Proxy] Forwarding request to: ...
   ```

### Проблема: CORS errors

**Причина:** Прямые запросы к auth service из браузера

**Решение:**
- Убедитесь что используете API routes (`/api/admin/users`)
- НЕ делайте прямые запросы к `http://localhost:8003`

### Проблема: MSW все еще активен

**Причина:** `NEXT_PUBLIC_USE_MSW=true` в `.env.local`

**Решение:**
1. Установите `NEXT_PUBLIC_USE_MSW=false`
2. Перезапустите dev сервер
3. Проверьте консоль - должно быть:
   ```
   [MSW] Mocking disabled - using real API
   ```

## Тестирование интеграции

### Тест 1: Получение списка пользователей

```bash
# Получите токен (замените на ваш)
TOKEN="your_jwt_token_here"

# Прямой запрос к auth service
curl -X GET "http://localhost:8003/api/v1/auth/admin/users?limit=20&offset=0" \
  -H "Authorization: Bearer $TOKEN"
```

### Тест 2: Создание пользователя

```bash
curl -X POST "http://localhost:8003/api/v1/auth/admin/users" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "SecurePass123!",
    "full_name": "Test User",
    "roles": ["user_manager"]
  }'
```

### Тест 3: Через Next.js API

```bash
# Через браузер или Postman
# GET http://localhost:3000/api/admin/users
# Cookie: auth_token=your_jwt_token
```

## Переменные окружения

### Обязательные

```env
# Режим работы
NEXT_PUBLIC_USE_MSW=false

# Auth Service
AUTH_SERVICE_URL=http://localhost:8003
AUTH_SERVICE_API_URL=http://localhost:8003/api/v1/auth
```

### Опциональные

```env
# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Auth endpoints (уже настроены в .env)
NEXT_PUBLIC_AUTH_URL=http://localhost:8003
NEXT_PUBLIC_AUTH_TOKEN_PATH=/api/v1/auth/oauth/token
```

## Логирование

### Frontend (Browser Console)

```javascript
[MSW] Mocking disabled - using real API
[useUsers] Fetching users from: /api/admin/users?page=1&limit=10
[useUsers] Response status: 200
[useUsers] Received data: { data: [...], pagination: {...} }
```

### Backend (Terminal)

```
[API Proxy] Forwarding request to: http://localhost:8003/api/v1/auth/admin/users?page=1&limit=10
[API Proxy] Received data from auth service: { data: [...] }
```

## Следующие шаги

После успешной интеграции:

1. ✅ Протестировать все CRUD операции
2. ✅ Проверить фильтрацию и поиск
3. ✅ Протестировать блокировку/разблокировку
4. ✅ Протестировать сброс пароля
5. ✅ Добавить обработку ошибок
6. ✅ Настроить production конфигурацию

## Production Deployment

Для production:

```env
# .env.production
NEXT_PUBLIC_USE_MSW=false
AUTH_SERVICE_URL=https://auth.yourdomain.com
AUTH_SERVICE_API_URL=https://auth.yourdomain.com/api/v1/auth
NEXT_PUBLIC_APP_URL=https://admin.yourdomain.com
```

## Контакты

Если возникли проблемы:
1. Проверьте логи в консоли браузера
2. Проверьте логи в терминале dev сервера
3. Проверьте логи auth service
4. Проверьте Network tab в DevTools
