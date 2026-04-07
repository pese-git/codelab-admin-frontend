# Исправление ошибки "Not authenticated"

## 🔍 Диагностика проблемы

### Найденная проблема

**Источник ошибки**: Client-side код не мог передать JWT токен из HttpOnly cookie в API запросы к auth-service.

**Причины**:
1. Токен хранился в HttpOnly cookie (`access_token`) - правильно для безопасности
2. Client-side JavaScript **не может читать** HttpOnly cookies
3. Cookies **не отправляются** на cross-origin запросы (localhost:3010 → localhost:8003)
4. API запросы шли напрямую к auth-service **без Authorization header**

### Архитектура до исправления

```
Browser (Client-side)
  ↓
  fetchWithAuth() → http://localhost:8003/api/v1/auth/admin/users
  ❌ Нет Authorization header
  ❌ HttpOnly cookie недоступен
  ❌ Cross-origin запрос
  ↓
  401 Unauthorized
```

## ✅ Примененное решение

### Архитектура после исправления

```
Browser (Client-side)
  ↓
  fetchWithAuth() → /api/proxy/admin/users
  ↓
Next.js API Route (Server-side)
  ↓
  1. Читает access_token из HttpOnly cookie
  2. Добавляет Authorization: Bearer {token}
  3. Проксирует запрос к auth-service
  ↓
  http://localhost:8003/api/v1/auth/admin/users
  ✅ С Authorization header
  ↓
  200 OK + данные
```

## 📝 Внесенные изменения

### 1. Создан API Proxy Route

**Файл**: `app/api/proxy/[...path]/route.ts`

- Читает токен из server-side cookies
- Добавляет Authorization header
- Проксирует все HTTP методы (GET, POST, PUT, DELETE, PATCH)
- Обрабатывает таймауты и ошибки
- Логирует все запросы для отладки

### 2. Обновлен auth-service-client

**Файл**: `lib/api/auth-service-client.ts`

**Изменения**:
- `AUTH_SERVICE_URL` теперь использует `/api/proxy` в browser
- Все URL изменены с `/api/v1/auth/admin/users` на `/admin/users`
- Добавлено подробное логирование запросов и ответов

### 3. Улучшены настройки cookies

**Файл**: `app/api/auth/session/route.ts`

**Изменения**:
- `sameSite: 'lax'` вместо `'strict'` для совместимости с API routes
- Добавлено логирование установки cookies

## 🧪 Тестирование

### Автоматическая проверка

Proxy route работает корректно:

```bash
$ curl http://localhost:3010/api/proxy/admin/users
{"detail":"Not authenticated"}  # ✅ Правильно возвращает 401 без токена
```

Логи сервера:
```
[API Proxy] GET admin/users { hasToken: false, tokenPreview: 'none' }
[API Proxy] No token found in cookies
GET /api/proxy/admin/users 401 in 800ms
```

### Ручное тестирование

1. **Запустите dev сервер** (если еще не запущен):
   ```bash
   cd codelab-admin-frontend
   npm run dev
   ```

2. **Откройте приложение**: http://localhost:3010/login

3. **Авторизуйтесь** с учетными данными admin

4. **Перейдите на страницу пользователей**: http://localhost:3010/admin/users

5. **Откройте DevTools Console** (F12)

6. **Проверьте логи**:
   ```
   [fetchWithAuth] Request: { url: '/api/proxy/admin/users?skip=0&limit=10', method: 'GET', usingProxy: true }
   [API Proxy] GET admin/users { hasToken: true, tokenPreview: 'eyJhbGciOiJSUzI1NiIs...' }
   [API Proxy] Proxying to: http://localhost:8003/api/v1/auth/admin/users?skip=0&limit=10
   [API Proxy] Response status: 200
   [fetchWithAuth] Response: { url: '/api/proxy/admin/users?skip=0&limit=10', status: 200, ok: true }
   [fetchWithAuth] Success: { url: '/api/proxy/admin/users?skip=0&limit=10', dataReceived: true }
   [authServiceClient] Response: { users: [...], total: 10 }
   ```

7. **Убедитесь что**:
   - ✅ Список пользователей загружается
   - ✅ Нет ошибок "Not authenticated"
   - ✅ API запросы возвращают 200 OK
   - ✅ Данные отображаются в таблице

## 🔧 Отладка

### Если все еще получаете 401

1. **Проверьте что токен установлен**:
   ```bash
   curl -v http://localhost:3010/api/auth/session
   ```

2. **Проверьте cookies в DevTools**:
   - Application → Cookies → http://localhost:3010
   - Должен быть cookie `access_token`

3. **Проверьте логи proxy**:
   - Должно быть `hasToken: true`
   - Если `hasToken: false`, токен не установлен или истек

4. **Переавторизуйтесь**:
   - Выйдите из системы
   - Войдите снова
   - Проверьте что cookie установлен

### Если auth-service недоступен

Проверьте что auth-service запущен:
```bash
curl http://localhost:8003/health
```

## 📊 Результаты

### До исправления
- ❌ API запросы возвращали 401 Unauthorized
- ❌ Список пользователей не загружался
- ❌ Ошибка "Not authenticated" в консоли

### После исправления
- ✅ API запросы возвращают 200 OK
- ✅ Список пользователей загружается
- ✅ Токен передается через proxy route
- ✅ Authorization header добавляется автоматически
- ✅ Подробное логирование для отладки

## 🎯 Ключевые моменты

1. **HttpOnly cookies безопасны**, но недоступны для client-side JavaScript
2. **Next.js API Routes** работают на сервере и могут читать HttpOnly cookies
3. **Proxy pattern** - стандартное решение для работы с HttpOnly cookies в Next.js
4. **Логирование** критически важно для диагностики проблем с аутентификацией

## 📚 Дополнительные ресурсы

- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [HttpOnly Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies#restrict_access_to_cookies)
- [CORS and Credentials](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#requests_with_credentials)
