# Security Headers Configuration

## Обзор

Приложение использует комплексный набор security headers для защиты от распространенных веб-уязвимостей. Все headers настраиваются через [`next.config.mjs`](../next.config.mjs) и применяются ко всем маршрутам приложения.

## Настроенные Headers

### 1. Strict-Transport-Security (HSTS)

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

**Защита:** MITM (Man-in-the-Middle) атаки, protocol downgrade атаки

**Описание:** 
- Принудительное использование HTTPS для всех соединений
- `max-age=31536000` - кэшируется в браузере на 1 год
- `includeSubDomains` - распространяется на все поддомены
- `preload` - добавляет домен в HSTS preload list браузеров

**Примечание:** Этот header автоматически добавляет домен в список браузеров для обязательного HTTPS использования.

### 2. Content-Security-Policy (CSP)

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; 
style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; 
font-src 'self' data:; connect-src 'self' http://localhost:8003 http://localhost:8004 ws://localhost:8004; 
frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

**Защита:** XSS атаки, code injection, clickjacking

**Политики:**

| Директива | Значение | Описание |
|-----------|----------|----------|
| `default-src` | `'self'` | По умолчанию разрешены ресурсы только с текущего домена |
| `script-src` | `'self' 'unsafe-inline' 'unsafe-eval'` | Скрипты - необходимы для Next.js в dev режиме |
| `style-src` | `'self' 'unsafe-inline'` | Стили - необходимы для inline стилей Ant Design |
| `img-src` | `'self' data: https:` | Изображения - локальные, data URLs и HTTPS источники |
| `font-src` | `'self' data:` | Шрифты - локальные и data URLs |
| `connect-src` | `'self' http://localhost:8003 http://localhost:8004 ws://localhost:8004` | AJAX/WebSocket - auth-service и core-service |
| `frame-ancestors` | `'none'` | Защита от iframe embedding |
| `base-uri` | `'self'` | Base URL ограничен текущим доменом |
| `form-action` | `'self'` | Form submission только на текущий домен |

**Примечания:**
- `'unsafe-inline'` и `'unsafe-eval'` в `script-src` необходимы для работы Next.js в dev режиме
- В production режиме рекомендуется использовать nonce-based CSP для большей безопасности
- `'unsafe-inline'` в `style-src` требуется для inline стилей Ant Design компонентов

### 3. X-XSS-Protection

```
X-XSS-Protection: 1; mode=block
```

**Защита:** XSS атаки (для старых браузеров, которые не поддерживают CSP)

**Описание:**
- `1` - включить защиту
- `mode=block` - блокировать страницу при обнаружении XSS

**Примечание:** Современные браузеры используют CSP вместо этого header, но он полезен для старых браузеров.

### 4. X-Frame-Options

```
X-Frame-Options: DENY
```

**Защита:** Clickjacking атаки

**Описание:** Полностью запретить встраивание страницы в iframe на других сайтах

### 5. X-Content-Type-Options

```
X-Content-Type-Options: nosniff
```

**Защита:** MIME type sniffing атаки

**Описание:** Браузер не будет гадать тип контента, используя только Content-Type header

### 6. Referrer-Policy

```
Referrer-Policy: strict-origin-when-cross-origin
```

**Защита:** Утечка информации через referrer header

**Описание:**
- При переходе на другие сайты отправляется только домен (без пути)
- Внутри сайта отправляется полный referrer
- Более безопасно, чем full referrer, но удобнее, чем no-referrer

### 7. Permissions-Policy

```
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
```

**Защита:** Несанкционированный доступ к browser features

**Описание:**

| Функция | Значение | Описание |
|---------|----------|----------|
| `camera` | `()` | Доступ к веб-камере запрещен |
| `microphone` | `()` | Доступ к микрофону запрещен |
| `geolocation` | `()` | Доступ к геолокации запрещен |
| `interest-cohort` | `()` | Google FLoC запрещен (privacy) |

## Production Considerations

### 1. CSP Nonce Strategy

В production рекомендуется использовать nonce-based CSP вместо `'unsafe-inline'`:

```javascript
// Генерируем random nonce для каждого запроса
const nonce = crypto.randomBytes(16).toString('base64');

// В CSP используем:
"script-src 'nonce-" + nonce + "'",
"style-src 'nonce-" + nonce + "'",

// В HTML применяем:
<script nonce={nonce}>...</script>
<style nonce={nonce}>...</style>
```

### 2. Domain Whitelist

Обновите `connect-src` с production доменами вместо localhost:

```javascript
// Dev
"connect-src 'self' http://localhost:8003 http://localhost:8004 ws://localhost:8004"

// Production
"connect-src 'self' https://auth.example.com https://core.example.com wss://core.example.com"
```

### 3. HSTS Preload

Добавьте домен в [HSTS Preload List](https://hstspreload.org/):
1. Убедитесь, что HSTS включен на основном домене
2. Включите `preload` в HSTS header (уже включен)
3. Посетите https://hstspreload.org/ и добавьте домен

### 4. CSP Reporting

Рассмотрите добавление `report-uri` для мониторинга нарушений CSP:

```javascript
"report-uri https://your-monitoring-service.com/csp-report"
```

Это позволит получать отчеты о попытках нарушения CSP политики.

## Тестирование

### Локальное тестирование

Проверить headers можно через curl:

```bash
curl -I http://localhost:3001
```

Вывод должен содержать все security headers:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Content-Security-Policy: ...
X-XSS-Protection: 1; mode=block
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
```

### Браузер DevTools

Проверить headers в браузере:
1. Открыть DevTools (F12)
2. Перейти на вкладку Network
3. Загрузить страницу
4. Кликнуть на основной запрос
5. Открыть вкладку Response Headers

### Online Tools

Использовать online сервисы для проверки:
- [Security Headers](https://securityheaders.com/) - анализ всех security headers
- [CSP Evaluator](https://csp-evaluator.withgoogle.com/) - проверка CSP политики
- [Mozilla Observatory](https://observatory.mozilla.org/) - комплексный анализ безопасности

## Troubleshooting

### Content не загружается с CSP ошибками

**Проблема:** В консоли браузера видны ошибки о нарушении CSP.

**Решение:**
1. Проверьте источник контента в ошибке
2. Добавьте источник в соответствующую директиву CSP
3. Проверьте правильность URL (протокол, домен, порт)

### HSTS блокирует доступ

**Проблема:** Браузер блокирует доступ к HTTP версии сайта.

**Решение:**
1. Очистите HSTS данные браузера (chrome://net-internals/#hsts)
2. Используйте HTTPS для доступа
3. Или обновите HSTS max-age на более короткий период для тестирования

### Inline стили не работают с CSP

**Проблема:** Ant Design стили не применяются.

**Решение:**
- Убедитесь, что `'unsafe-inline'` присутствует в `style-src`
- Это необходимо для работы Ant Design в текущей версии

## Ссылки

- [OWASP Security Headers](https://owasp.org/www-project-secure-headers/)
- [MDN Web Docs - HTTP Headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
- [HSTS Preload](https://hstspreload.org/)
- [Security Headers Best Practices](https://securityheaders.com/)
