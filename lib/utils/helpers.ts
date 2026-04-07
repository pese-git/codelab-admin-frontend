import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Форматирование даты в строку
 *
 * @example
 * ```ts
 * formatDate(new Date(), 'YYYY-MM-DD')
 * formatDate('2026-04-06', 'DD.MM.YYYY')
 * ```
 */
export function formatDate(
  date: Date | string | number,
  format: string = 'DD.MM.YYYY'
): string {
  try {
    return dayjs(date).format(format);
  } catch {
    return '';
  }
}

/**
 * Форматирование времени с датой
 */
export function formatDateTime(
  date: Date | string | number,
  format: string = 'DD.MM.YYYY HH:mm:ss'
): string {
  try {
    return dayjs(date).format(format);
  } catch {
    return '';
  }
}

/**
 * Форматирование денежной суммы
 *
 * @example
 * ```ts
 * formatCurrency(1234.56) // '1 234,56 ₽'
 * formatCurrency(1234.56, 'USD') // '$1,234.56'
 * ```
 */
export function formatCurrency(
  amount: number,
  currency: string = 'RUB',
  locale: string = 'ru-RU'
): string {
  try {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return formatter.format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/**
 * Форматирование больших чисел (1000 → '1K', 1000000 → '1M')
 */
export function formatNumber(
  num: number,
  decimals: number = 1
): string {
  if (num === 0) return '0';

  const k = 1000;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['', 'K', 'M', 'B', 'T'];

  const i = Math.floor(Math.log(Math.abs(num)) / Math.log(k));

  return (
    parseFloat((num / Math.pow(k, i)).toFixed(dm)) + sizes[i]
  );
}

/**
 * Сокращение текста до определенной длины
 *
 * @example
 * ```ts
 * truncate('Hello World', 8) // 'Hello...'
 * ```
 */
export function truncate(
  text: string,
  length: number,
  suffix: string = '...'
): string {
  if (text.length <= length) return text;
  return text.substring(0, length - suffix.length) + suffix;
}

/**
 * Debounce функция
 *
 * @example
 * ```ts
 * const debouncedSearch = debounce((query) => {
 *   console.log('Search:', query);
 * }, 300);
 *
 * debouncedSearch('react');
 * debouncedSearch('react hooks'); // только это будет выполнено
 * ```
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, delay);
  };
}

/**
 * Throttle функция
 *
 * @example
 * ```ts
 * const throttledScroll = throttle(() => {
 *   console.log('Scrolling...');
 * }, 300);
 * ```
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
): (...args: Parameters<T>) => void {
  let lastCall = 0;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn(...args);
    }
  };
}

/**
 * Комбинирование className (альтернатива clsx)
 *
 * @example
 * ```ts
 * cn('btn', isActive && 'btn-active', 'btn-lg')
 * // → 'btn btn-active btn-lg'
 * ```
 */
export function cn(...inputs: (string | boolean | undefined | null)[]): string {
  return inputs.filter((x) => typeof x === 'string').join(' ');
}

/**
 * Проверка, является ли значение пусто (null, undefined, пустая строка)
 */
export function isEmpty(value: any): boolean {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  );
}

/**
 * Глубокое слияние объектов
 */
export function deepMerge<T extends Record<string, any>>(
  target: T,
  source: Partial<T>
): T {
  const result = { ...target };

  for (const key in source) {
    if (source.hasOwnProperty(key)) {
      const sourceValue = source[key];
      const targetValue = result[key];

      if (
        sourceValue &&
        typeof sourceValue === 'object' &&
        !Array.isArray(sourceValue) &&
        targetValue &&
        typeof targetValue === 'object' &&
        !Array.isArray(targetValue)
      ) {
        result[key] = deepMerge(targetValue, sourceValue);
      } else {
        result[key] = sourceValue as any;
      }
    }
  }

  return result;
}

/**
 * Преобразование объекта в URL query string
 *
 * @example
 * ```ts
 * objectToQueryString({ page: 1, size: 10 })
 * // → 'page=1&size=10'
 * ```
 */
export function objectToQueryString(obj: Record<string, any>): string {
  const params = new URLSearchParams();

  Object.entries(obj).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      params.append(key, String(value));
    }
  });

  return params.toString();
}

/**
 * Преобразование URL query string в объект
 *
 * @example
 * ```ts
 * queryStringToObject('page=1&size=10')
 * // → { page: '1', size: '10' }
 * ```
 */
export function queryStringToObject(queryString: string): Record<string, string> {
  const params = new URLSearchParams(queryString);
  const result: Record<string, string> = {};

  params.forEach((value, key) => {
    result[key] = value;
  });

  return result;
}

/**
 * Копирование текста в буфер обмена
 */
export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    // Fallback для старых браузеров
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

/**
 * Задержка выполнения (Promise версия setTimeout)
 *
 * @example
 * ```ts
 * await delay(1000); // Ждет 1 секунду
 * ```
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Повторная попытка функции при ошибке
 *
 * @example
 * ```ts
 * await retry(() => api.users.list(), { attempts: 3, delay: 1000 })
 * ```
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: { attempts?: number; delay?: number } = {}
): Promise<T> {
  const { attempts = 3, delay: delayMs = 1000 } = options;

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === attempts - 1) {
        throw error;
      }
      await delay(delayMs);
    }
  }

  throw new Error('Retry failed');
}

/**
 * Генерация уникального ID
 */
export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
