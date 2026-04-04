# OpenSpec спецификации для CodeLab Admin Frontend

Этот директорий содержит полную OpenSpec документацию для административной панели CodeLab.

---

## 📋 Спецификации

### 1. [`admin-frontend-specification.md`](admin-frontend-specification.md)

**Основная спецификация проекта**

Полный обзор приложения Admin Frontend, включая:
- Обзор проекта и цели
- Архитектура и технологический стек
- Функциональные требования (5 основных модулей)
- Страницы и маршруты
- Управление состоянием
- UI/UX требования
- Безопасность (аутентификация, авторизация)
- Производительность
- Тестирование
- Развертывание
- Success criteria и roadmap

**Когда использовать:** Начните отсюда для общего понимания проекта и требований.

---

### 2. [`api-integration.md`](api-integration.md)

**Детальная спецификация API интеграции**

Полная документация всех API endpoints, включая:
- Аутентификация и авторизация (OAuth2, JWT)
- User Management API (auth-service)
- LLM Providers API (core-service)
- Audit Log API
- Dashboard Stats API
- Health Check API
- System Configuration API
- HTTP Client реализация
- Error handling
- Request/Response flow

**Когда использовать:** При разработке API client layer, интеграции с backend сервисами.

**Endpoints по категориям:**
- **User Management:** GET/PATCH/DELETE /admin/users/*
- **LLM Providers:** GET/POST/PATCH/DELETE /admin/llm-providers/*
- **Audit Log:** GET /admin/audit-log/*
- **Dashboard:** GET /admin/dashboard/*
- **Settings:** GET/PATCH /admin/settings/*

---

### 3. [`components-library.md`](components-library.md)

**Спецификация библиотеки компонентов**

Документация всех переиспользуемых компонентов, включая:
- Ant Design компоненты (базовый UI)
- Custom компоненты (админ-специфичные)
- Layout компоненты (AdminShell, Header, Sidebar)
- Data Display компоненты (Tables, Charts)
- Form компоненты (UserForm, ProviderForm, SettingsForm)
- Status и State компоненты
- Loading и Empty states
- Error handling компоненты
- Dialogs и Modals
- Search и Filter компоненты
- Design patterns
- Component testing

**Когда использовать:** При разработке новых страниц и функций, создании новых компонентов.

**Компоненты по типам:**
- **Layout:** AdminShell, Header, Sidebar
- **Tables:** DataTable, UsersTable, ProvidersTable, AuditTable
- **Forms:** UserForm, ProviderForm, SettingsForm
- **Charts:** UsageChart, CostChart, HealthChart
- **Common:** StatusBadge, ActionButtons, LoadingState, EmptyState, ErrorBoundary

---

### 4. [`security.md`](security.md)

**Спецификация безопасности**

Полная документация требований безопасности, включая:
- Управление токенами (JWT, Refresh Token)
- Аутентификация и сессии
- Role-Based Access Control (RBAC)
- Input Validation & Sanitization
- Protection against OWASP Top 10
- XSS, CSRF, SQL Injection, MITM защита
- Secrets management
- API Keys handling
- Audit & Logging
- Security Headers
- Data Protection
- Incident Response
- Security Testing

**Когда использовать:** При разработке аутентификации, работе с sensitive данными, настройке безопасности.

**Ключевые аспекты:**
- JWT RS256 с 15-минутным expiration
- Refresh Token с 7-дневным expiration
- HttpOnly cookies для XSS защиты
- SameSite=Strict для CSRF защиты
- RBAC с 5 ролями: system_admin, user_manager, llm_manager, audit_viewer, finance_viewer
- Zod validation для всех входных данных
- CSP заголовки для XSS защиты

---

## 🔗 Связь между спецификациями

```
admin-frontend-specification.md
├── Определяет функциональные требования
├── Указывает на api-integration.md
├── Указывает на components-library.md
└── Указывает на security.md

api-integration.md
├── Документирует все API endpoints
├── Определяет TypeScript types
└── Описывает HTTP Client реализацию

components-library.md
├── Описывает все компоненты
├── Включает Props interfaces
├── Соответствует структуре проекта
└── Следует Ant Design patterns

security.md
├── Применяется ко всем компонентам
├── Относится к api-integration.md
└── Определяет требования для middleware
```

---

## 📂 Структура проекта

Спецификации соответствуют следующей структуре проекта:

```
codelab-admin-frontend/
├── openspec/
│   ├── config.yaml                    (Context и правила для OpenSpec)
│   └── specs/                         (Спецификации - этот директорий)
│       ├── README.md                  (Этот файл)
│       ├── admin-frontend-specification.md
│       ├── api-integration.md
│       ├── components-library.md
│       └── security.md
│
├── app/
│   ├── (auth)/login/page.tsx
│   ├── admin/
│   │   ├── page.tsx                   (Dashboard)
│   │   ├── users/page.tsx             (User List)
│   │   ├── users/[id]/page.tsx        (User Details)
│   │   ├── llm-providers/page.tsx     (Providers List)
│   │   ├── llm-providers/[id]/page.tsx (Provider Details)
│   │   ├── audit-log/page.tsx         (Audit Log)
│   │   └── settings/page.tsx          (Settings)
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── layout/
│   │   ├── admin-shell.tsx
│   │   ├── header.tsx
│   │   └── sidebar.tsx
│   ├── tables/
│   │   ├── data-table.tsx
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
│   ├── common/
│   │   ├── status-badge.tsx
│   │   ├── action-buttons.tsx
│   │   ├── loading-state.tsx
│   │   ├── empty-state.tsx
│   │   ├── error-boundary.tsx
│   │   ├── error-message.tsx
│   │   ├── search-form.tsx
│   │   └── filter-panel.tsx
│   └── dialogs/
│       ├── confirm-dialog.tsx
│       ├── user-details-dialog.tsx
│       └── provider-test-dialog.tsx
│
├── lib/
│   ├── api/
│   │   ├── http-client.ts
│   │   ├── auth-client.ts
│   │   ├── core-client.ts
│   │   └── types.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useUsers.ts
│   │   ├── useProviders.ts
│   │   └── useAuditLog.ts
│   ├── types.ts
│   ├── schemas.ts
│   ├── utils.ts
│   └── constants.ts
│
├── middleware.ts
├── next.config.mjs
├── package.json
└── README.md
```

---

## 🚀 Как использовать спецификации

### Для разработчиков

1. **Изучить общую архитектуру:**
   - Прочитать [`admin-frontend-specification.md`](admin-frontend-specification.md) (Обзор и Архитектура разделы)

2. **Разрабатывать новые страницы:**
   - Посмотреть требования в [`admin-frontend-specification.md`](admin-frontend-specification.md)
   - Проверить API endpoints в [`api-integration.md`](api-integration.md)
   - Использовать компоненты из [`components-library.md`](components-library.md)
   - Убедиться в безопасности согласно [`security.md`](security.md)

3. **Разрабатывать новые компоненты:**
   - Соответствовать patterns из [`components-library.md`](components-library.md)
   - Использовать Ant Design компоненты
   - Применять security требования из [`security.md`](security.md)

4. **Интегрировать API:**
   - Следовать спецификации из [`api-integration.md`](api-integration.md)
   - Использовать TypeScript types
   - Реализовать error handling
   - Добавить retry logic и caching

### Для тестировщиков

1. **Unit & Integration Tests:**
   - Проверить компоненты согласно [`components-library.md`](components-library.md)
   - Тестировать API integration согласно [`api-integration.md`](api-integration.md)

2. **Security Testing:**
   - Использовать checklist из [`security.md`](security.md)
   - Проверить RBAC реализацию
   - Тестировать OWASP Top 10 уязвимостей

3. **E2E Testing:**
   - Использовать user journeys из [`admin-frontend-specification.md`](admin-frontend-specification.md)
   - Проверить все функциональные модули

### Для архитекторов

1. **Планирование новых фич:**
   - Проверить feasibility согласно текущей архитектуре
   - Использовать roadmap из [`admin-frontend-specification.md`](admin-frontend-specification.md)

2. **Масштабирование:**
   - Проверить performance targets
   - Планировать улучшения кэширования
   - Рассмотреть real-time updates для future phases

3. **Security Review:**
   - Использовать checklist из [`security.md`](security.md)
   - Планировать penetration testing

---

## ✅ Success Criteria

Все спецификации разработаны с учетом следующих критериев:

### Функциональные
- ✅ Все 5 модулей MVP полностью описаны
- ✅ Все API endpoints документированы
- ✅ Все компоненты задокументированы
- ✅ Все сценарии использования покрыты

### Нефункциональные
- ✅ Performance targets определены
- ✅ Security requirements задокументированы
- ✅ Accessibility guidelines включены
- ✅ Testing strategy описана

---

## 📚 Дополнительные ресурсы

- [Ant Design Documentation](https://ant.design/)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [JWT.io](https://jwt.io/)

---

## 📝 История обновлений

| Дата | Версия | Изменения |
|------|--------|-----------|
| 4 апреля 2026 | 1.0.0 | Начальная версия всех спецификаций |

---

## 🔗 Связанные документы

- **Project README:** [`../../README.md`](../../README.md)
- **Auth Service:** [`../../../codelab-auth-service/docs/TECHNICAL_SPECIFICATION.md`](../../../codelab-auth-service/docs/TECHNICAL_SPECIFICATION.md)
- **Core Service:** [`../../../codelab-core-service/openspec/config.yaml`](../../../codelab-core-service/openspec/config.yaml)

---

**Последнее обновление:** 4 апреля 2026
