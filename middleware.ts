import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware для обработки запросов
 * Здесь можно добавить проверку аутентификации, логирование и другую логику
 */
export function middleware(request: NextRequest) {
  return NextResponse.next();
}

// Конфигурация маршрутов для применения middleware
export const config = {
  matcher: [
    /*
     * Применяется ко всем путям, кроме:
     * - _next/static (статические файлы)
     * - _next/image (оптимизированные изображения)
     * - favicon.ico (иконка сайта)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
