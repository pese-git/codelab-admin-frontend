# Отчет об исправлении: Отображение ролей пользователей

**Дата:** 2026-04-07  
**Статус:** ✅ Исправлено

## Описание проблемы

При отображении списка пользователей в админ-панели не отображались роли пользователей, хотя:
- Колонка "Roles" присутствовала в таблице
- API возвращал данные о ролях в правильном формате

### Пример ответа API
```json
{
  "items": [
    {
      "id": "37d7be69-cf4b-4096-96d1-4dbc76ef21be",
      "email": "admin@codelab.local",
      "username": "admin",
      "roles": [
        {
          "id": "eb226b4f-6209-484e-8c2e-71e583fff35c",
          "name": "admin",
          "display_name": "Administrator"
        }
      ]
    }
  ]
}
```

## Диагностика

### Возможные источники проблемы (анализ)
1. ❌ Проблема в API route - данные корректно проксируются
2. ❌ Проблема в хуке useUsers - данные корректно передаются
3. ❌ Проблема в компоненте таблицы - рендеринг работает правильно
4. ✅ **Проблема в функции трансформации данных** - роли не извлекались из ответа API
5. ❌ Проблема с типизацией - TypeScript не блокировал код

### Подтверждение диагноза

Добавлено логирование в ключевых точках:

**В `transformAuthServiceUser`:**
```
Input user: { roles: [{id: "...", name: "admin", display_name: "Administrator"}], rolesIsArray: true }
```

**В `UsersTable`:**
```
Rendering roles: { roles: [], rolesLength: 0 }
```

**Вывод:** Роли приходят из API, но теряются при трансформации.

## Источник проблемы

**Файл:** `codelab-admin-frontend/lib/api/auth-service-client.ts`  
**Функция:** `transformAuthServiceUser` (строка 126)

### Проблемный код
```typescript
function transformAuthServiceUser(user: AuthServiceUser): User {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    full_name: user.username,
    is_active: user.is_active,
    is_email_confirmed: user.email_confirmed ?? false,
    roles: [], // ❌ ПРОБЛЕМА: всегда пустой массив!
    created_at: user.created_at,
    updated_at: user.updated_at,
    last_login_at: user.last_login_at,
    status: user.is_active ? 'active' : 'inactive',
  };
}
```

### Причина
Функция `transformAuthServiceUser` игнорировала поле `roles` из ответа API и всегда возвращала пустой массив. Комментарий в коде говорил "будет заполнено из roles array если есть", но фактически заполнение не происходило.

## Решение

### Исправленный код
```typescript
function transformAuthServiceUser(user: AuthServiceUser): User {
  // Извлекаем названия ролей из массива объектов ролей
  // API возвращает: roles: [{id: "...", name: "admin", display_name: "Administrator"}]
  // Нам нужно: roles: ["admin"]
  const roles = user.roles?.map(role => role.name) || [];

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    full_name: user.username,
    is_active: user.is_active,
    is_email_confirmed: user.email_confirmed ?? false,
    roles: roles as any, // ✅ Преобразуем объекты ролей в массив строк
    created_at: user.created_at,
    updated_at: user.updated_at,
    last_login_at: user.last_login_at,
    status: user.is_active ? 'active' : 'inactive',
  };
}
```

### Что изменилось
1. Добавлено извлечение названий ролей из массива объектов: `user.roles?.map(role => role.name)`
2. Добавлена обработка случая, когда роли отсутствуют: `|| []`
3. Добавлены комментарии для понимания трансформации данных

## Измененные файлы

1. **`codelab-admin-frontend/lib/api/auth-service-client.ts`**
   - Исправлена функция `transformAuthServiceUser`
   - Добавлено извлечение ролей из ответа API

## Результат

✅ Роли пользователей теперь корректно отображаются в таблице  
✅ Колонка "Roles" показывает теги с названиями ролей (например, "admin")  
✅ Цветовая кодировка ролей работает корректно  

## Тестирование

### Ручное тестирование
1. Открыта страница `/admin/users`
2. Проверено отображение ролей в таблице
3. Подтверждено: роли отображаются корректно

### Проверка в консоли браузера
- Логи показывают корректную трансформацию данных
- Роли успешно извлекаются из объектов API

## Рекомендации

### Предотвращение подобных проблем в будущем

1. **Добавить unit-тесты для функции `transformAuthServiceUser`**
   ```typescript
   describe('transformAuthServiceUser', () => {
     it('should extract role names from role objects', () => {
       const input = {
         roles: [{ id: '1', name: 'admin', display_name: 'Admin' }]
       };
       const result = transformAuthServiceUser(input);
       expect(result.roles).toEqual(['admin']);
     });
   });
   ```

2. **Улучшить типизацию**
   - Использовать строгие типы вместо `as any`
   - Добавить валидацию данных из API

3. **Добавить E2E тесты**
   - Проверка отображения ролей в таблице пользователей
   - Проверка корректности данных из API

## Связанные файлы

- `lib/api/auth-service-client.ts` - исправлена трансформация данных
- `lib/api/types/index.ts` - определение типа User
- `components/tables/users-table.tsx` - отображение ролей
- `app/admin/users/page.tsx` - страница списка пользователей
