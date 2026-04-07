/**
 * MSW (Mock Service Worker) конфигурация для браузера
 * Позволяет условно включать/отключать мокирование API
 */

/**
 * Инициализировать MSW если он включен через NEXT_PUBLIC_ENABLE_MSW
 * 
 * По умолчанию MSW отключен и используется реальный API Auth Service
 * Для использования mock API, установи NEXT_PUBLIC_ENABLE_MSW=true в .env.local
 */
export async function enableMocking() {
  // Если MSW отключен, используем реальный API
  if (process.env.NEXT_PUBLIC_ENABLE_MSW !== 'true') {
    console.log('[API] Using real Auth Service API (NEXT_PUBLIC_ENABLE_MSW=false)');
    return;
  }

  console.log('[MSW] Initializing Mock Service Worker...');

  // На сервере используем server handlers для тестирования
  if (typeof window === 'undefined') {
    try {
      const { server } = await import('../../tests/mocks/server');
      server.listen();
      console.log('[MSW] Server handlers initialized for testing');
    } catch (error) {
      console.warn('[MSW] Failed to initialize server handlers:', error);
    }
    return;
  }

  // В браузере MSW отключен по умолчанию
  console.log('[MSW] Mock Service Worker disabled in browser');
}
