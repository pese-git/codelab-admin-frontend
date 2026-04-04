# OpenSpec: Components Library Спецификация

**Версия:** 1.0.0  
**Статус:** 📋 Production Ready  
**Дата создания:** 4 апреля 2026

---

## 📦 Обзор библиотеки компонентов

Admin Frontend использует две уровня компонентов:

1. **Third-party Components** — Ant Design 5 для базового UI
2. **Custom Components** — переиспользуемые компоненты для специфических функций админ-панели

---

## 🔧 Tech Stack

| Библиотека | Версия | Использование |
|-----------|--------|---------------|
| **React** | 19.1.1 | UI library |
| **Next.js** | 15.5.6 | React framework |
| **Ant Design** | 5.27.0 | Component library |
| **TypeScript** | 5.9.3 | Type safety |
| **React Query** | 5.90.2 | Server state management |
| **React Hook Form** | TBD | Form state management |
| **recharts** | TBD | Charts and graphs |

---

## 🎨 Ant Design компоненты

### Layout компоненты

- **Layout** — основная структура (Header, Sider, Content, Footer)
- **Menu** — навигация в сайдбаре
- **Breadcrumb** — навигационная цепочка

### Data Display компоненты

- **Table** — таблицы с фильтрацией, сортировкой, пагинацией
- **List** — списки
- **Descriptions** — отображение данных ключ-значение
- **Statistic** — отображение метрик (используется на Dashboard)
- **Card** — контейнеры для контента
- **Collapse** — сворачиваемые панели

### Form компоненты

- **Form** — обертка форм
- **Input** — текстовые поля
- **Select** — выпадающие списки
- **DatePicker** — выбор дат
- **TimePicker** — выбор времени
- **Checkbox** — чекбоксы
- **Radio** — радиокнопки
- **Button** — кнопки (Primary, Secondary, Danger)
- **InputNumber** — числовые поля

### Feedback компоненты

- **Modal** — модальные окна (подтверждение, формы)
- **Message** — уведомления (success, error, warning, info)
- **Notification** — уведомления в углу экрана
- **Popconfirm** — подтверждение при клике
- **Tooltip** — подсказки при наведении
- **Alert** — блоки предупреждений

### Navigation компоненты

- **Pagination** — пагинация таблиц
- **Tabs** — вкладки для группировки контента
- **Drawer** — боковые панели

### Other компоненты

- **Avatar** — аватары пользователей
- **Tag** — теги и метки
- **Badge** — индикаторы (для статусов)
- **Progress** — индикаторы прогресса
- **Spin** — loading spinners
- **Empty** — состояние пустого списка
- **Result** — результатные страницы (404, 500, etc.)

---

## 🛠️ Custom Components

### Layout Components

#### AdminShell

**Файл:** `components/layout/admin-shell.tsx`

**Назначение:** Главная оболочка админ-панели с header, sidebar и контентом

**Props:**
```typescript
interface AdminShellProps {
  children: React.ReactNode;
  title?: string;
}
```

**Использование:**
```typescript
<AdminShell title="Users Management">
  <UserList />
</AdminShell>
```

**Компоненты:**
- Header: Logo + User Menu + Logout
- Sidebar: Navigation Menu
- Content Area: Dynamic page content

---

#### Header

**Файл:** `components/layout/header.tsx`

**Компоненты:**
- Logo (CodeLab Admin)
- Breadcrumb navigation
- User dropdown menu (Profile, Settings, Logout)
- Dark mode toggle (future)

---

#### Sidebar

**Файл:** `components/layout/sidebar.tsx`

**Компоненты:**
- Navigation menu (Dashboard, Users, LLM Providers, Audit Log, Settings)
- Active route highlighting
- Collapse/expand sidebar (mobile)

---

### Data Display Components

#### DataTable

**Файл:** `components/tables/data-table.tsx`

**Назначение:** Универсальная таблица с фильтрацией, сортировкой, пагинацией

**Props:**
```typescript
interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  loading?: boolean;
  pagination?: PaginationInfo;
  onPaginationChange?: (page: number, limit: number) => void;
  rowKey: string | ((record: T) => string);
  rowActions?: (record: T) => React.ReactNode;
}
```

**Использование:**
```typescript
const columns = [
  { key: 'email', title: 'Email', dataIndex: 'email' },
  { key: 'status', title: 'Status', dataIndex: 'status', render: (status) => <StatusBadge status={status} /> }
];

<DataTable
  columns={columns}
  data={users}
  loading={isLoading}
  pagination={pagination}
  rowActions={(user) => <ActionButtons user={user} />}
/>
```

**Особенности:**
- Встроенная сортировка
- Встроенная пагинация
- Loading skeleton
- Empty state
- Resizable columns (future)

---

#### UsersTable

**Файл:** `components/tables/users-table.tsx`

**Назначение:** Таблица пользователей с специфичными для Users модулем колонками

**Колонки:**
- Email
- Username
- Status (badge)
- Last Login (humanized time)
- Sessions Count
- Actions (View Details, Reset Password, Block, Delete)

**Действия:**
- Click row → Open User Details
- Reset Password → Confirm modal → API call
- Block User → Confirm modal → API call
- Delete User → Confirm modal → API call

---

#### ProvidersTable

**Файл:** `components/tables/providers-table.tsx`

**Колонки:**
- Name
- Type (openai/anthropic)
- Status (badge)
- Models (count)
- Cost/Day
- Last Tested (humanized time)
- Actions (View Details, Edit, Test, Delete)

---

#### AuditTable

**Файл:** `components/tables/audit-table.tsx`

**Колонки:**
- Timestamp (humanized)
- Action (user.created, provider.deleted, etc.)
- Resource Type (user, provider, config)
- Actor Email
- Status (success/failure badge)
- Details (expandable row)
- IP Address

---

### Form Components

#### UserForm

**Файл:** `components/forms/user-form.tsx`

**Назначение:** Форма для создания/редактирования пользователя (admin panel)

**Поля:**
- Email (текст, required, email validation)
- Username (текст, required)
- Status (select: active, inactive, suspended)
- Role (select: user, admin, moderator)
- First Name (текст)
- Last Name (текст)
- Timezone (select with common timezones)

**Валидация:** Zod schema

```typescript
const userFormSchema = z.object({
  email: z.string().email('Invalid email'),
  username: z.string().min(3).max(50),
  status: z.enum(['active', 'inactive', 'suspended']),
  role: z.enum(['user', 'admin', 'moderator']),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  timezone: z.string().default('UTC'),
});
```

**Кнопки:**
- Submit (Save)
- Cancel

---

#### ProviderForm

**Файл:** `components/forms/provider-form.tsx`

**Назначение:** Форма для создания/редактирования LLM провайдера

**Поля:**
- Name (текст, required)
- Type (select: openai, anthropic, custom)
- API Key (password field with toggle visibility)
- Organization ID (текст)
- Models (multi-select of available models for provider type)
- Enabled (checkbox)

**Валидация:**
- API Key validation (specific format for each provider type)
- At least one model must be selected

---

#### SettingsForm

**Файл:** `components/forms/settings-form.tsx`

**Назначение:** Форма для обновления системных настроек

**Sections:**
1. **Rate Limiting**
   - Requests per hour (number, default 1000)
   - Requests per day (number, default 10000)
   - Window size (number, default 60)

2. **Email Settings**
   - SMTP Host (текст)
   - SMTP Port (number)
   - SMTP Username (текст)
   - SMTP Password (password field)
   - From Email (текст, email validation)
   - From Name (текст)
   - Test Email Button

3. **Logging**
   - Retention Days (number, default 90)
   - Log Level (select: debug, info, warning, error)

---

### Chart Components

#### UsageChart

**Файл:** `components/charts/usage-chart.tsx`

**Назначение:** Линейный график использования API запросов за период

**Props:**
```typescript
interface UsageChartProps {
  data: DashboardUsagePoint[];
  period: '6h' | '24h' | '7d' | '30d';
}
```

**Library:** recharts

**Axes:**
- X: Time (hourly or daily)
- Y: Request count
- Secondary Y: Token count (dual axis)

---

#### CostChart

**Файл:** `components/charts/cost-chart.tsx`

**Назначение:** Столбчатая диаграмма расходов по провайдерам

**Chart Type:** Bar chart

**Data:** By provider (OpenAI, Anthropic, etc.)

---

#### HealthChart

**Файл:** `components/charts/health-chart.tsx`

**Назначение:** Отображение здоровья микросервисов

**Компоненты:**
- Service Name
- Status (green/yellow/red badge)
- Latency (ms)
- Uptime percentage

---

### Status & State Components

#### StatusBadge

**Файл:** `components/common/status-badge.tsx`

**Назначение:** Отображение статуса с соответствующим цветом

**Props:**
```typescript
interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'suspended' | 'deleted' | 'testing' | 'error' | 'success' | 'failure';
  label?: string;
}
```

**Цвета:**
- active → green
- inactive → gray
- suspended → orange
- deleted → red
- testing → blue
- error → red
- success → green
- failure → red

---

#### ActionButtons

**Файл:** `components/common/action-buttons.tsx`

**Назначение:** Группа кнопок действий для строк таблицы

**Props:**
```typescript
interface ActionButtonsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onReset?: () => void;
  onTest?: () => void;
  loading?: boolean;
}
```

**Компоненты:**
- View Details (icon button, tooltip)
- Edit (icon button, tooltip)
- Delete (icon button with confirm, danger color)
- Reset (icon button, tooltip)
- Test (icon button, tooltip)

**Behavior:**
- Иконка вместо текста для компактности
- Tooltip на наведение
- Confirm modal для delete/reset/test

---

### Loading & Empty States

#### LoadingState

**Файл:** `components/common/loading-state.tsx`

**Компоненты:**
- Skeleton screens для таблиц (Ant Design Skeleton)
- Spinner для асинхронных операций

**Props:**
```typescript
interface LoadingStateProps {
  type?: 'skeleton' | 'spinner';
  rows?: number; // for skeleton
}
```

---

#### EmptyState

**Файл:** `components/common/empty-state.tsx`

**Назначение:** Отображение когда данных нет

**Props:**
```typescript
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

**Использование:**
```typescript
{users.length === 0 && (
  <EmptyState
    title="No users found"
    description="Try adjusting your filters"
    action={{
      label: 'Clear filters',
      onClick: handleClearFilters,
    }}
  />
)}
```

---

### Error Handling

#### ErrorBoundary

**Файл:** `components/common/error-boundary.tsx`

**Назначение:** Ловушка ошибок в компонентах

**Компоненты:**
- Логирование ошибок
- Отображение fallback UI
- Кнопка повторной загрузки

```typescript
<ErrorBoundary>
  <UserList />
</ErrorBoundary>
```

---

#### ErrorMessage

**Файл:** `components/common/error-message.tsx`

**Назначение:** Отображение error message при неудачном API запросе

**Props:**
```typescript
interface ErrorMessageProps {
  error?: Error | null;
  title?: string;
  onRetry?: () => void;
}
```

**Компоненты:**
- Иконка ошибки (red)
- Сообщение об ошибке
- Кнопка "Retry" (если предоставлена)

---

### Dialogs & Modals

#### ConfirmDialog

**Файл:** `components/dialogs/confirm-dialog.tsx`

**Назначение:** Подтверждение удаления/опасного действия

**Props:**
```typescript
interface ConfirmDialogProps {
  title: string;
  description: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  loading?: boolean;
}
```

**Использование:**
```typescript
<ConfirmDialog
  title="Delete user?"
  description="This action cannot be undone"
  type="danger"
  confirmText="Delete"
  onConfirm={handleDeleteUser}
/>
```

---

#### UserDetailsDialog

**Файл:** `components/dialogs/user-details-dialog.tsx`

**Назначение:** Модальное окно с полной информацией о пользователе

**Компоненты:**
- User basic info (email, username, status)
- Sessions list
- Projects list
- Tabs: Details, Sessions, Projects, Activity

---

#### ProviderTestDialog

**Файл:** `components/dialogs/provider-test-dialog.tsx`

**Назначение:** Диалог для тестирования провайдера

**Поля:**
- Model selector (по доступным моделям провайдера)
- Prompt textarea
- Test button

**Результат:**
- Success message с response и latency
- Error message с деталями ошибки

---

### Search & Filter Components

#### SearchForm

**Файл:** `components/common/search-form.tsx`

**Назначение:** Форма поиска с debouncing

**Props:**
```typescript
interface SearchFormProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  debounceMs?: number; // default: 300
  loading?: boolean;
}
```

**Особенности:**
- Debouncing для оптимизации
- Clear button (X icon)
- Loading indicator

---

#### FilterPanel

**Файл:** `components/common/filter-panel.tsx`

**Назначение:** Боковая панель с фильтрами

**Props:**
```typescript
interface FilterPanelProps {
  filters: FilterConfig[];
  onFilterChange: (filters: Record<string, any>) => void;
}

interface FilterConfig {
  key: string;
  label: string;
  type: 'select' | 'date-range' | 'checkbox' | 'input';
  options?: Array<{ label: string; value: any }>;
}
```

**Использование:**
```typescript
<FilterPanel
  filters={[
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ]
    },
    {
      key: 'created_date',
      label: 'Created Date',
      type: 'date-range',
    }
  ]}
  onFilterChange={handleFilterChange}
/>
```

---

## 🎨 Design Patterns

### Container/Presenter Pattern

**Example:**

```typescript
// Container (handles logic)
function UserListContainer() {
  const { data, isLoading, error } = useUsers();
  
  return (
    <UserListPresenter
      users={data}
      loading={isLoading}
      error={error}
    />
  );
}

// Presenter (handles UI)
function UserListPresenter({ users, loading, error }) {
  return (
    <ErrorBoundary error={error}>
      <UsersTable data={users} loading={loading} />
    </ErrorBoundary>
  );
}
```

---

### Compound Components

**Example:**

```typescript
// Card with header, content, actions
<DataCard>
  <DataCard.Header title="User Details" />
  <DataCard.Content>
    {/* content */}
  </DataCard.Content>
  <DataCard.Actions>
    <Button>Save</Button>
  </DataCard.Actions>
</DataCard>
```

---

## 🧪 Component Testing

### Unit Tests

**File naming:** `ComponentName.test.tsx`

**Example:**

```typescript
describe('StatusBadge', () => {
  it('renders correct color for active status', () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText('Active')).toHaveClass('bg-green-500');
  });

  it('renders correct color for error status', () => {
    render(<StatusBadge status="error" />);
    expect(screen.getByText('Error')).toHaveClass('bg-red-500');
  });
});
```

---

### Story-driven Testing

**Framework:** Storybook (future)

```typescript
// StatusBadge.stories.tsx
export default {
  title: 'Components/StatusBadge',
  component: StatusBadge,
};

export const Active = () => <StatusBadge status="active" />;
export const Error = () => <StatusBadge status="error" />;
```

---

## 📋 Component Inventory

| Компонент | Файл | Статус |
|-----------|------|--------|
| **Layout Components** | | |
| AdminShell | `layout/admin-shell.tsx` | ✅ MVP |
| Header | `layout/header.tsx` | ✅ MVP |
| Sidebar | `layout/sidebar.tsx` | ✅ MVP |
| **Tables** | | |
| DataTable | `tables/data-table.tsx` | ✅ MVP |
| UsersTable | `tables/users-table.tsx` | ✅ MVP |
| ProvidersTable | `tables/providers-table.tsx` | ✅ MVP |
| AuditTable | `tables/audit-table.tsx` | ✅ MVP |
| **Forms** | | |
| UserForm | `forms/user-form.tsx` | ✅ MVP |
| ProviderForm | `forms/provider-form.tsx` | ✅ MVP |
| SettingsForm | `forms/settings-form.tsx` | ✅ MVP |
| **Charts** | | |
| UsageChart | `charts/usage-chart.tsx` | ✅ MVP |
| CostChart | `charts/cost-chart.tsx` | ✅ MVP |
| HealthChart | `charts/health-chart.tsx` | ✅ MVP |
| **Common** | | |
| StatusBadge | `common/status-badge.tsx` | ✅ MVP |
| ActionButtons | `common/action-buttons.tsx` | ✅ MVP |
| LoadingState | `common/loading-state.tsx` | ✅ MVP |
| EmptyState | `common/empty-state.tsx` | ✅ MVP |
| ErrorBoundary | `common/error-boundary.tsx` | ✅ MVP |
| ErrorMessage | `common/error-message.tsx` | ✅ MVP |
| SearchForm | `common/search-form.tsx` | ✅ MVP |
| FilterPanel | `common/filter-panel.tsx` | ✅ MVP |
| **Dialogs** | | |
| ConfirmDialog | `dialogs/confirm-dialog.tsx` | ✅ MVP |
| UserDetailsDialog | `dialogs/user-details-dialog.tsx` | ✅ MVP |
| ProviderTestDialog | `dialogs/provider-test-dialog.tsx` | ✅ MVP |

---

## 🎯 Best Practices

### Props Design

- Keep props minimal and meaningful
- Use TypeScript interfaces for type safety
- Provide sensible defaults

```typescript
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'primary' | 'secondary' | 'danger'; // default: 'primary'
  loading?: boolean; // default: false
  disabled?: boolean; // default: false
}
```

### Performance

- Use React.memo for components that don't change often
- Use useCallback for event handlers passed as props
- Use useMemo for expensive computations
- Lazy load modals and dialogs

```typescript
const UserListRow = React.memo(({ user, onEdit }) => (
  <tr onClick={() => onEdit(user.id)}>
    {/* row content */}
  </tr>
));
```

### Accessibility

- Use semantic HTML (button, form, nav, etc.)
- Add aria-labels for icon buttons
- Ensure keyboard navigation
- Test with WCAG validator

```typescript
<button
  aria-label="Delete user"
  onClick={handleDelete}
>
  <DeleteIcon />
</button>
```

### Styling

- Use Ant Design theme variables
- Follow consistent naming for custom classes
- Use CSS modules or Tailwind for additional styles
- Keep styles close to components

```typescript
// Using Ant Design tokens
import { useToken } from 'antd/theme';

function MyComponent() {
  const { token } = useToken();
  return <div style={{ color: token.colorPrimary }}>...</div>;
}
```

---

## 📚 Дополнительные ресурсы

- Ant Design docs: https://ant.design/components/overview/
- React docs: https://react.dev/
- TypeScript handbook: https://www.typescriptlang.org/docs/
