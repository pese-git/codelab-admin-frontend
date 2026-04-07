import {
  formatDate,
  formatCurrency,
  truncate,
  debounce,
  isEmpty,
  deepMerge,
  objectToQueryString,
  queryStringToObject,
  delay,
  cn,
} from '../helpers';

describe('Helper Functions', () => {
  describe('formatDate', () => {
    it('должен форматировать дату в заданный формат', () => {
      const date = new Date('2026-04-06');
      const result = formatDate(date, 'DD.MM.YYYY');
      expect(result).toMatch(/\d{2}\.\d{2}\.\d{4}/);
    });

    it('должен обрабатывать строковые даты', () => {
      const result = formatDate('2026-04-06', 'YYYY-MM-DD');
      expect(result).toBe('2026-04-06');
    });

    it('должен возвращать пустую строку при ошибке', () => {
      const result = formatDate('invalid-date', 'DD.MM.YYYY');
      expect(result).toBe('');
    });
  });

  describe('formatCurrency', () => {
    it('должен форматировать число в валюту', () => {
      const result = formatCurrency(1234.56, 'RUB', 'ru-RU');
      expect(result).toContain('1');
      expect(result).toContain('234');
    });

    it('должен использовать RUB по умолчанию', () => {
      const result = formatCurrency(1000);
      expect(result).toContain('1000');
    });
  });

  describe('truncate', () => {
    it('должен сокращать текст до заданной длины', () => {
      const text = 'Hello World!';
      const result = truncate(text, 8);
      expect(result).toBe('Hello...');
      expect(result.length).toBeLessThanOrEqual(8);
    });

    it('не должен сокращать короткий текст', () => {
      const text = 'Hi';
      const result = truncate(text, 10);
      expect(result).toBe('Hi');
    });

    it('должен использовать кастомный суффикс', () => {
      const text = 'Hello World!';
      const result = truncate(text, 8, '—');
      expect(result).toMatch(/—$/);
    });
  });

  describe('debounce', () => {
    jest.useFakeTimers();

    it('должен отложить вызов функции', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 300);

      debouncedFn();
      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(300);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('должен отменить предыдущий вызов при новом вызове', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 300);

      debouncedFn();
      jest.advanceTimersByTime(100);
      debouncedFn();
      jest.advanceTimersByTime(300);

      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    jest.useRealTimers();
  });

  describe('isEmpty', () => {
    it('должен определить пустые значения', () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
      expect(isEmpty('')).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
    });

    it('должен определить непустые значения', () => {
      expect(isEmpty('text')).toBe(false);
      expect(isEmpty([1])).toBe(false);
      expect(isEmpty({ a: 1 })).toBe(false);
      expect(isEmpty(0)).toBe(false);
    });
  });

  describe('deepMerge', () => {
    it('должен глубоко объединять объекты', () => {
      const target = { a: { b: 1 } } as any;
      const source = { a: { c: 2 } } as any;
      const result = deepMerge(target, source);

      expect(result).toEqual({ a: { b: 1, c: 2 } });
    });

    it('должен перезаписывать примитивные значения', () => {
      const target = { a: 1, b: 2 };
      const source = { a: 10 };
      const result = deepMerge(target, source);

      expect(result).toEqual({ a: 10, b: 2 });
    });
  });

  describe('objectToQueryString', () => {
    it('должен преобразовать объект в query string', () => {
      const obj = { page: 1, size: 10, name: 'test' };
      const result = objectToQueryString(obj);

      expect(result).toContain('page=1');
      expect(result).toContain('size=10');
      expect(result).toContain('name=test');
    });

    it('должен пропустить null и undefined значения', () => {
      const obj = { a: 1, b: null, c: undefined };
      const result = objectToQueryString(obj);

      expect(result).toContain('a=1');
      expect(result).not.toContain('b');
      expect(result).not.toContain('c');
    });
  });

  describe('queryStringToObject', () => {
    it('должен преобразовать query string в объект', () => {
      const queryString = 'page=1&size=10&name=test';
      const result = queryStringToObject(queryString);

      expect(result).toEqual({
        page: '1',
        size: '10',
        name: 'test',
      });
    });

    it('должен обработать пустой query string', () => {
      const result = queryStringToObject('');
      expect(result).toEqual({});
    });
  });

  describe('cn', () => {
    it('должен объединять классы', () => {
      const result = cn('btn', 'btn-primary', 'btn-lg');
      expect(result).toBe('btn btn-primary btn-lg');
    });

    it('должен пропускать falsy значения', () => {
      const result = cn('btn', false && 'btn-disabled', undefined, 'btn-lg');
      expect(result).toBe('btn btn-lg');
    });
  });

  describe('delay', () => {
    it('должен вернуть resolved promise после задержки', async () => {
      const start = Date.now();
      await delay(100);
      const end = Date.now();

      expect(end - start).toBeGreaterThanOrEqual(100);
    });
  });
});
