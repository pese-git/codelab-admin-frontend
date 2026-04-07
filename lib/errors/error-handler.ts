/**
 * Типы ошибок API
 */
export interface ApiErrorResponse {
  message?: string;
  error?: string;
  status?: number;
  code?: string;
  details?: Record<string, any>;
}

/**
 * Класс для кастомных ошибок приложения
 */
export class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number = 500,
    public details?: Record<string, any>
  ) {
    super();
    this.name = 'AppError';
  }
}

/**
 * Обработка ошибок API и преобразование в читаемое сообщение
 *
 * @example
 * ```ts
 * try {
 *   await api.users.list();
 * } catch (error) {
 *   const message = handleApiError(error);
 *   console.log(message);
 * }
 * ```
 */
export function handleApiError(error: unknown): string {
  // Обработка ошибок fetch/axios
  if (error instanceof Error) {
    // Сетевая ошибка
    if (error.message === 'Failed to fetch') {
      return 'Ошибка соединения. Проверьте подключение к интернету.';
    }

    // JSON ошибка
    if (error instanceof SyntaxError && error.message.includes('JSON')) {
      return 'Ошибка парсинга ответа сервера.';
    }

    return error.message;
  }

  // Обработка объектов ошибок API
  if (typeof error === 'object' && error !== null) {
    const errorObj = error as any;

    // Response объект с JSON
    if (errorObj.data?.message) {
      return errorObj.data.message;
    }

    if (errorObj.message) {
      return errorObj.message;
    }

    if (errorObj.error?.message) {
      return errorObj.error.message;
    }

    // Ошибка с деталями
    if (typeof errorObj === 'object') {
      const msg = errorObj.message || errorObj.error || errorObj.msg;
      if (msg) return msg;
    }
  }

  // Обработка строковых ошибок
  if (typeof error === 'string') {
    return error;
  }

  // Fallback
  return 'Произошла неизвестная ошибка. Пожалуйста, повторите попытку.';
}

/**
 * Проверка, является ли ошибка ошибкой аутентификации
 */
export function isAuthError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.code === 'UNAUTHORIZED' || error.statusCode === 401;
  }

  if (typeof error === 'object' && error !== null) {
    const errorObj = error as any;
    return (
      errorObj.status === 401 ||
      errorObj.statusCode === 401 ||
      errorObj.code === 'UNAUTHORIZED' ||
      errorObj.message?.includes('Unauthorized') ||
      errorObj.message?.includes('Не авторизован')
    );
  }

  return false;
}

/**
 * Проверка, является ли ошибка ошибкой прав доступа
 */
export function isForbiddenError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.code === 'FORBIDDEN' || error.statusCode === 403;
  }

  if (typeof error === 'object' && error !== null) {
    const errorObj = error as any;
    return (
      errorObj.status === 403 ||
      errorObj.statusCode === 403 ||
      errorObj.code === 'FORBIDDEN' ||
      errorObj.message?.includes('Forbidden')
    );
  }

  return false;
}

/**
 * Проверка, является ли ошибка ошибкой валидации
 */
export function isValidationError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.code === 'VALIDATION_ERROR' || error.statusCode === 422;
  }

  if (typeof error === 'object' && error !== null) {
    const errorObj = error as any;
    return (
      errorObj.status === 422 ||
      errorObj.statusCode === 422 ||
      errorObj.code === 'VALIDATION_ERROR' ||
      (errorObj.details && typeof errorObj.details === 'object')
    );
  }

  return false;
}

/**
 * Проверка, является ли ошибка сетевой ошибкой
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof Error) {
    return (
      error.message === 'Failed to fetch' ||
      error.message.includes('Network') ||
      error.message.includes('timeout')
    );
  }

  return false;
}

/**
 * Получение статус кода из ошибки
 */
export function getErrorStatusCode(error: unknown): number | null {
  if (error instanceof AppError) {
    return error.statusCode;
  }

  if (typeof error === 'object' && error !== null) {
    const errorObj = error as any;
    return errorObj.status || errorObj.statusCode || null;
  }

  return null;
}

/**
 * Получение деталей ошибки для разработки
 */
export function getErrorDetails(error: unknown): Record<string, any> {
  const details: Record<string, any> = {};

  if (error instanceof AppError) {
    details.code = error.code;
    details.statusCode = error.statusCode;
    details.details = error.details;
  } else if (error instanceof Error) {
    details.name = error.name;
    details.message = error.message;
    details.stack = error.stack;
  } else if (typeof error === 'object') {
    Object.assign(details, error);
  } else {
    details.error = String(error);
  }

  return details;
}


