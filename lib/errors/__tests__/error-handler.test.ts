import {
  handleApiError,
  isAuthError,
  isForbiddenError,
  isValidationError,
  isNetworkError,
  getErrorStatusCode,
  AppError,
} from '../error-handler';

describe('Error Handler Functions', () => {
  describe('handleApiError', () => {
    it('должен обработать Error объект', () => {
      const error = new Error('Custom error message');
      const result = handleApiError(error);
      expect(result).toBe('Custom error message');
    });

    it('должен обработать сетевые ошибки', () => {
      const error = new Error('Failed to fetch');
      const result = handleApiError(error);
      expect(result).toContain('Ошибка соединения');
    });

    it('должен обработать объект с message', () => {
      const error = { message: 'API Error' };
      const result = handleApiError(error);
      expect(result).toBe('API Error');
    });

    it('должен обработать объект с data.message', () => {
      const error = { data: { message: 'Validation failed' } };
      const result = handleApiError(error);
      expect(result).toBe('Validation failed');
    });

    it('должен вернуть fallback сообщение для неизвестной ошибки', () => {
      const result = handleApiError({});
      expect(result).toContain('неизвестная ошибка');
    });

    it('должен обработать строковые ошибки', () => {
      const result = handleApiError('String error');
      expect(result).toBe('String error');
    });
  });

  describe('isAuthError', () => {
    it('должен определить 401 ошибки', () => {
      const error = { status: 401, message: 'Unauthorized' };
      expect(isAuthError(error)).toBe(true);
    });

    it('должен определить AppError с UNAUTHORIZED кодом', () => {
      const error = new AppError('UNAUTHORIZED', 401);
      expect(isAuthError(error)).toBe(true);
    });

    it('не должен определить другие ошибки как auth ошибки', () => {
      const error = { status: 500, message: 'Server Error' };
      expect(isAuthError(error)).toBe(false);
    });
  });

  describe('isForbiddenError', () => {
    it('должен определить 403 ошибки', () => {
      const error = { status: 403, message: 'Forbidden' };
      expect(isForbiddenError(error)).toBe(true);
    });

    it('должен определить AppError с FORBIDDEN кодом', () => {
      const error = new AppError('FORBIDDEN', 403);
      expect(isForbiddenError(error)).toBe(true);
    });
  });

  describe('isValidationError', () => {
    it('должен определить 422 ошибки', () => {
      const error = { status: 422, message: 'Validation Error' };
      expect(isValidationError(error)).toBe(true);
    });

    it('должен определить ошибки с деталями валидации', () => {
      const error = { details: { email: 'Invalid email' } };
      expect(isValidationError(error)).toBe(true);
    });
  });

  describe('isNetworkError', () => {
    it('должен определить сетевые ошибки', () => {
      const error = new Error('Failed to fetch');
      expect(isNetworkError(error)).toBe(true);
    });

    it('должен определить ошибки timeout', () => {
      const error = new Error('Request timeout');
      expect(isNetworkError(error)).toBe(true);
    });
  });

  describe('getErrorStatusCode', () => {
    it('должен получить статус код из объекта ошибки', () => {
      const error = { status: 404 };
      expect(getErrorStatusCode(error)).toBe(404);
    });

    it('должен получить статус код из AppError', () => {
      const error = new AppError('NOT_FOUND', 404);
      expect(getErrorStatusCode(error)).toBe(404);
    });

    it('должен вернуть null если статус код не найден', () => {
      const error = new Error('Unknown error');
      expect(getErrorStatusCode(error)).toBeNull();
    });
  });

  describe('AppError', () => {
    it('должен создать AppError с кодом и статусом', () => {
      const error = new AppError('CUSTOM_ERROR', 500, { details: 'Some details' });

      expect(error.code).toBe('CUSTOM_ERROR');
      expect(error.statusCode).toBe(500);
      expect(error.details).toEqual({ details: 'Some details' });
    });

    it('должен иметь имя AppError', () => {
      const error = new AppError('TEST_ERROR', 400);
      expect(error.name).toBe('AppError');
    });
  });
});
