# Admin Frontend

MVP админ-панели для CodeLab на Next.js 15 с OAuth2 интеграцией.

## 🏗️ Архитектура

- **Next.js 15** с App Router
- **OAuth2 Password Grant** для аутентификации через auth-service
- **JWT RS256** токены с автоматическим refresh
- **Secure cookies** для хранения refresh token
- **Middleware** для защиты `/admin/*` маршрутов
- **TypeScript** со Zod валидацией

## 📦 Установка и запуск

### Требования
- Node.js 18+
- Auth Service работающий на `http://localhost:8003`
- Admin API на `http://localhost:8000/api/v1`

### Шаги

```bash
# 1. Перейти в директорию
cd codelab-admin-frontend

# 2. Установить зависимости
npm install

# 3. Создать .env.local (опционально для продакшена)
cp .env.example .env.local
# Обновить NEXT_PUBLIC_AUTH_SERVICE_URL если необходимо

# 4. Запустить dev сервер
npm run dev
```

Откройте: **http://localhost:3010**

### Demo Credentials

```
Username: testuser
Password: password
```

## 🔐 OAuth2 Интеграция

### 1. Аутентификация (Password Grant)

```typescript
// lib/auth-client.ts
const result = await getTokensByPassword(username, password);
// → { access_token, refresh_token, expires_in }
```

Сервис auth-service получает username/password и возвращает JWT токены.

### 2. Хранение токенов

- **Access Token (15 мин)**: localStorage + cookie для передачи в запросах
- **Refresh Token (30 дней)**: secure cookie (`HttpOnly` на продакшене)

### 3. Автоматический refresh

Если access token истёк, но refresh token ещё валиден:

```typescript
// hooks/use-auth.ts → refreshAccessToken()
// Вызывается каждые 5 минут или при истечении exp
```

### 4. Защита маршрутов

```typescript
// middleware.ts
// - Проверяет наличие валидного access token
// - Redirectит на /login если токен отсутствует или истёк
// - Позволяет refresh, если есть refresh token
```

### 5. API запросы с авторизацией

```typescript
// lib/api.ts
// Автоматически добавляет Authorization header
const response = await fetch(url, {
  headers: {
    Authorization: `Bearer ${accessToken}`
  }
});
```

## 🔄 Поток использования

```
1. User → /login (не авторизован)
   ↓
2. Ввод username/password
   ↓
3. POST /api/v1/auth/oauth/token (auth-service)
   ↓
4. Auth-service → JWT access + refresh
   ↓
5. Frontend сохраняет токены в localStorage + cookies
   ↓
6. Redirect → /admin/dashboard
   ↓
7. useAuth hook проверяет exp каждые 5 минут
   ↓
8. При exp < now + 60s → refresh grant
   ↓
9. Новые токены → сохраняются → можно работать дальше
   ↓
10. Logout → очистить токены → /login
```

## 📡 Environment Variables

```bash
# Auth Service (для OAuth2)
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:8003

# Admin API (для dashboard, users, etc.)
NEXT_PUBLIC_ADMIN_API_URL=http://localhost:8000/api/v1

# Use mock data или реальное API
NEXT_PUBLIC_USE_MOCKS=true
```

## 🛠️ Структура проекта

```
app/
├── (auth)/
│   └── login/
│       └── page.tsx          # Страница входа с OAuth2
├── (admin)/
│   ├── layout.tsx            # AdminShell обёртка
│   ├── dashboard/page.tsx    # Мониторинг
│   ├── users/page.tsx        # Управление пользователями
│   ├── approvals/page.tsx    # Заглушка
│   └── llm-providers/page.tsx # Заглушка

lib/
├── auth-client.ts            # OAuth2 клиент
├── jwt.ts                     # JWT утилиты
├── api.ts                     # API клиент с авторизацией
├── types.ts                   # TypeScript типы
└── mock-data.ts               # Mock данные

hooks/
└── use-auth.ts                # React hook для управления auth

components/
└── admin-shell.tsx            # Боковая навигация + user info

middleware.ts                  # Защита маршрутов
```

## 🔒 Безопасность

### Текущая реализация

- ✅ OAuth2 Password Grant
- ✅ JWT RS256 (асимметричная криптография)
- ✅ Automatic token refresh
- ✅ Token expiration checking
- ✅ Middleware protection for admin routes

### Рекомендации для продакшена

1. **HTTPS only** — все запросы через HTTPS
2. **HttpOnly cookies** — refresh token в HttpOnly, Secure, SameSite=Strict
3. **CSRF protection** — добавить CSRF токены для mutations
4. **Rate limiting** — на auth-service уже реализовано
5. **Token rotation** — refresh grant генерирует новый refresh token
6. **Logout revocation** — добавить endpoint для revoke токенов на auth-service

## 📚 API Endpoints

### OAuth2 (auth-service)

```bash
# Password Grant
POST /api/v1/auth/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=password&client_id=codelab-admin-frontend&username=testuser&password=password&scope=api:read+api:write
```

```bash
# Refresh Token Grant
POST /api/v1/auth/oauth/token
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&client_id=codelab-admin-frontend&refresh_token=<REFRESH_TOKEN>
```

```bash
# Get JWKS (для валидации токенов)
GET /.well-known/jwks.json
```

## 🧪 Тестирование

```bash
# Локальный запуск с мок-данными
npm run dev
# → http://localhost:3010/login
# → username: testuser, password: password

# Запуск с реальным API
NEXT_PUBLIC_USE_MOCKS=false npm run dev
# Требует запущённого auth-service и admin API

# Типизация
npm run lint
```

## 📋 Следующие шаги

1. ✅ **OAuth2 Password Grant** — реализовано
2. ✅ **Automatic token refresh** — реализовано
3. ✅ **Middleware protection** — реализовано
4. ⏳ **Approvals page** — в разработке
5. ⏳ **LLM Providers page** — в разработке
6. ⏳ **Audit log page** — планируется
7. ⏳ **TanStack Query integration** — для кеширования
8. ⏳ **Ant Design components** — замена inline стилей
9. ⏳ **Role-based access control** — RBAC из JWT claims

## 📖 Документация

- [JWT RS256 Integration](../codelab-auth-service/openspec/specs/jwt-rs256-integration.md) — подробнее о JWT
- [Auth Service README](../codelab-auth-service/README.md) — OAuth2 endpoints
- [Core Service Security](../codelab-core-service/openspec/specs/security.md) — требования безопасности
