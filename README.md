# Admin Frontend (Starter Pack)

MVP каркас админ-панели для CodeLab на Next.js.

## Что есть

- App Router структура
- middleware для защиты `/admin/*`
- Страница входа `/login` (временная заглушка)
- Dashboard `/admin/dashboard` (данные из mock/API client)
- Users `/admin/users` (поиск + таблица)
- API слой с Zod валидацией

## Быстрый запуск

```bash
cd admin-frontend
npm install
npm run dev
```

Откройте: http://localhost:3010

## Переключение mock/API

По умолчанию используются mock-данные.

Создайте `.env.local`:

```bash
NEXT_PUBLIC_USE_MOCKS=false
NEXT_PUBLIC_ADMIN_API_URL=http://localhost:8000/api/v1
```

После этого `lib/api.ts` начнет ходить в реальные эндпоинты.

## Следующий шаг

1. Подключить реальный логин (JWT + role claims)
2. Заменить заглушку `admin_token` на secure cookie flow
3. Добавить страницы `approvals`, `llm-providers`, `audit-log`
4. Подключить TanStack Query и Ant Design компоненты поверх текущих экранов
