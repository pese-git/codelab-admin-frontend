# Исправление проблемы с отображением списка пользователей

## Диагностика

### Найденные проблемы

1. **MSW не инициализирован для браузера (КРИТИЧНО)** ⚠️
   - MSW был настроен только для тестов (`msw/node`)
   - Отсутствовала инициализация для dev режима (`msw/browser`)
   - API запросы падали с 404 ошибкой

2. **Проблема с Avatar компонентом**
   - Неправильное использование `src` prop в Avatar
   - Исправлено: убран некорректный `src` атрибут

3. **Отсутствие логирования для отладки**
   - Добавлено логирование в `useUsers` hook

## Исправленные файлы

### 1. Создан MSW browser setup
- **Файл**: `lib/mocks/browser.ts` (новый)
- **Описание**: Инициализация MSW worker для браузера

### 2. Создан MSW index
- **Файл**: `lib/mocks/index.ts` (новый)
- **Описание**: Функция `enableMocking()` для условной инициализации MSW

### 3. Создан MSW Provider
- **Файл**: `app/msw-provider.tsx` (новый)
- **Описание**: React компонент для асинхронной инициализации MSW перед рендером приложения

### 4. Обновлен Root Layout
- **Файл**: `app/layout.tsx`
- **Изменения**: Добавлен `<MSWProvider>` wrapper
- **Результат**: MSW инициализируется до рендера приложения

### 5. Обновлен useUsers hook
- **Файл**: `lib/hooks/useUsers.ts`
- **Изменения**: Добавлено console.log для отладки запросов и ответов

### 6. Исправлен UsersTable
- **Файл**: `components/tables/users-table.tsx`
- **Изменения**: Убран некорректный `src` prop из Avatar компонента

### 7. Установлен MSW Service Worker
- **Команда**: `npx msw init public/ --save`
- **Результат**: Создан `public/mockServiceWorker.js`

## Инструкции для проверки

### 1. Откройте браузер
```
http://localhost:3000/admin/users
```

### 2. Откройте DevTools (F12)

### 3. Проверьте Console
Вы должны увидеть:
```
[MSW] Mocking enabled for development
[useUsers] Fetching users from: /api/admin/users?page=1&limit=10
[useUsers] Response status: 200
[useUsers] Received data: { data: [...], pagination: {...} }
```

### 4. Проверьте Network tab
- Запрос к `/api/admin/users` должен возвращать 200 OK
- В ответе должны быть mock данные (6 пользователей)

### 5. Проверьте UI
Таблица должна отображать:
- ✅ 6 пользователей из mock данных
- ✅ Колонки: User, Roles, Status, Email Confirmed, Created, Last Login, Actions
- ✅ Фильтры: Search, Roles, Status
- ✅ Пагинация

## Ожидаемый результат

### Mock данные (6 пользователей):
1. **Admin User** - admin@example.com - System Admin
2. **John Doe** - john.doe@example.com - User Manager
3. **Jane Smith** - jane.smith@example.com - LLM Manager
4. **Bob Wilson** - bob.wilson@example.com - Audit Viewer (suspended)
5. **Alice Jones** - alice.jones@example.com - Finance Viewer
6. **Charlie Brown** - charlie.brown@example.com - System Admin, User Manager

## Проверка работоспособности

### Тест 1: Загрузка списка
- [ ] Таблица отображается
- [ ] Видны все 6 пользователей
- [ ] Нет ошибок в консоли

### Тест 2: Поиск
- [ ] Введите "john" в поле поиска
- [ ] Должен отобразиться только John Doe

### Тест 3: Фильтр по ролям
- [ ] Выберите "System Admin" в фильтре ролей
- [ ] Должны отобразиться Admin User и Charlie Brown

### Тест 4: Фильтр по статусу
- [ ] Выберите "Suspended" в фильтре статусов
- [ ] Должен отобразиться только Bob Wilson

### Тест 5: Действия
- [ ] Нажмите на кнопку "..." у любого пользователя
- [ ] Должно открыться меню с действиями:
  - View Details
  - Edit
  - Reset Password
  - Block/Unblock User
  - Delete

## Troubleshooting

### Если таблица не отображается:

1. **Проверьте консоль браузера**
   - Есть ли сообщение `[MSW] Mocking enabled for development`?
   - Если нет - MSW не инициализирован

2. **Проверьте Network tab**
   - Запрос к `/api/admin/users` возвращает 404?
   - Значит MSW не перехватывает запросы

3. **Жесткое обновление страницы**
   - Нажмите Ctrl+Shift+R (Cmd+Shift+R на Mac)
   - Это очистит кеш и перезагрузит Service Worker

4. **Проверьте Service Worker**
   - DevTools → Application → Service Workers
   - Должен быть активен `mockServiceWorker.js`
   - Если нет - нажмите "Unregister" и обновите страницу

5. **Перезапустите dev сервер**
   ```bash
   # Остановите текущий сервер (Ctrl+C)
   npm run dev
   ```

### Если видны ошибки TypeScript:

1. **Проверьте импорты**
   ```bash
   npm run type-check
   ```

2. **Переустановите зависимости**
   ```bash
   npm install
   ```

## Следующие шаги

После подтверждения, что список пользователей отображается:

1. ✅ Протестировать создание пользователя (`/admin/users/new`)
2. ✅ Протестировать редактирование пользователя
3. ✅ Протестировать удаление пользователя
4. ✅ Протестировать блокировку/разблокировку
5. ✅ Протестировать сброс пароля

## Технические детали

### Как работает MSW в dev режиме:

1. **MSWProvider** инициализируется в `app/layout.tsx`
2. Асинхронно загружается `lib/mocks/browser.ts`
3. Запускается Service Worker (`public/mockServiceWorker.js`)
4. Service Worker перехватывает все fetch запросы
5. Handlers из `tests/mocks/users-handlers.ts` обрабатывают запросы
6. Возвращаются mock данные вместо реальных API запросов

### Почему это работает только в dev:

```typescript
if (process.env.NODE_ENV === 'development') {
  // MSW активируется только в development
}
```

В production MSW не будет загружаться, и запросы пойдут к реальному API.

## Статус

- ✅ MSW browser setup создан
- ✅ MSW Provider добавлен в layout
- ✅ Service Worker установлен
- ✅ Логирование добавлено
- ✅ Avatar исправлен
- ✅ Dev сервер запущен
- ✅ API Proxy routes созданы для интеграции с auth service
- ✅ Авторизованные запросы настроены
- ✅ Переключение MSW/API режимов реализовано
- ⏳ Готово к тестированию

## Дополнительно: Интеграция с codelab-auth-service

Создана полная интеграция с реальным backend:

### Созданные файлы для интеграции:
1. **API Routes** (Next.js):
   - `app/api/admin/users/route.ts` - GET, POST
   - `app/api/admin/users/[id]/route.ts` - GET, PUT, DELETE
   - `app/api/admin/users/[id]/reset-password/route.ts` - POST
   - `app/api/admin/users/[id]/block/route.ts` - POST
   - `app/api/admin/users/[id]/unblock/route.ts` - POST

2. **Утилиты**:
   - `lib/utils/api-client.ts` - авторизованные fetch запросы
   - `lib/hooks/useUsers.ts` - обновлен для использования `authorizedFetch`

3. **Конфигурация**:
   - `.env.local.example` - пример настроек
   - `INTEGRATION_GUIDE.md` - полное руководство по интеграции

### Режимы работы:

**MSW режим** (по умолчанию):
```env
NEXT_PUBLIC_USE_MSW=true
```
- Используются mock данные
- Не требуется backend
- Для разработки UI

**API режим** (для интеграции):
```env
NEXT_PUBLIC_USE_MSW=false
AUTH_SERVICE_API_URL=http://localhost:8003/api/v1/auth
```
- Запросы идут к реальному auth service
- Требуется авторизация
- Для интеграционного тестирования

### Инструкции для переключения:

См. подробное руководство в [`INTEGRATION_GUIDE.md`](INTEGRATION_GUIDE.md)

## Автор исправления

Дата: 2026-04-06
Режим: Debug Mode
