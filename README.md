# Codelab Admin Frontend

Административная панель управления системой Codelab.

## Текущий статус

Реализован базовый MVP-каркас:
- `/login` - страница входа
- `/admin/dashboard` - обзор метрик
- `/admin/users` - каркас управления пользователями
- `/admin/llm-providers` - каркас управления провайдерами
- `/admin/audit-log` - каркас журнала событий
- `/admin/settings` - каркас настроек

Маршруты `/admin/*` защищены middleware-проверкой cookie `access_token`.

## Требования

- Node.js 22 или выше
- npm или yarn

## Установка

```bash
npm install
```

## Разработка

Запуск сервера разработки:

```bash
npm run dev
```

Приложение будет доступно по адресу `http://localhost:3010`

## Сборка

Сборка для продакшена:

```bash
npm run build
```

Запуск продакшен-сервера:

```bash
npm start
```

## Проверка кода

Запуск линтера:

```bash
npm run lint
```

## Переменные окружения

Скопируйте `.env.example` в `.env` и настройте необходимые переменные:

```bash
cp .env.example .env
```

Обязательные переменные окружения:
- `NEXT_PUBLIC_API_URL` - URL бэкэнд API
- `NEXT_PUBLIC_AUTH_URL` - URL сервиса аутентификации
- `NEXT_PUBLIC_AUTH_TOKEN_PATH` - путь до OAuth token endpoint
- `NEXT_PUBLIC_AUTH_SCOPE` - OAuth scope (опционально, по умолчанию пустой)

## Используемые технологии

- **Next.js** - фреймворк React
- **React** - библиотека для построения UI
- **TypeScript** - обеспечение типобезопасности
- **Ant Design** - компоненты пользовательского интерфейса
- **React Query** - получение и кеширование данных
- **Zod** - валидация схем данных
