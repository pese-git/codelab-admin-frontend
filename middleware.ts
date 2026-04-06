import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { getJWKS } from '@/lib/auth/jwks';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public routes - login page
  if (pathname === '/login' || pathname === '/') {
    const token = request.cookies.get('access_token')?.value;
    
    // Если уже авторизован с валидным токеном, редирект на admin
    if (token) {
      try {
        await jwtVerify(token, getJWKS(), {
          issuer: 'codelab-auth-service',
          audience: 'codelab-admin-frontend',
        });
        // Токен валиден, редирект на admin
        return NextResponse.redirect(new URL('/admin', request.url));
      } catch (error) {
        // Токен невалиден, разрешаем доступ к login
        console.warn('Invalid token on public route:', error);
      }
    }
    return NextResponse.next();
  }
  
  // Protected routes - все /admin/*
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('access_token')?.value;
    
    if (!token) {
      console.warn('No token found, redirecting to login');
      return NextResponse.redirect(new URL('/login', request.url));
    }
    
    try {
      // Валидация JWT с проверкой подписи через JWKS
      const { payload } = await jwtVerify(token, getJWKS(), {
        issuer: 'https://auth.codelab.local',
        audience: 'codelab-api',
      });
      
      // Проверка scopes - требуется admin:read для всех admin роутов
      const scopes = (payload.scopes as string[]) || [];
      if (!scopes.includes('admin:read')) {
        console.warn('Missing required scope: admin:read');
        return NextResponse.redirect(new URL('/forbidden', request.url));
      }
      
      // Дополнительная проверка ролей (опционально)
      const roles = (payload.roles as string[]) || [];
      const hasAdminRole = roles.some(role => 
        ['admin', 'super_admin'].includes(role)
      );
      
      if (!hasAdminRole) {
        console.warn('User does not have admin role');
        return NextResponse.redirect(new URL('/forbidden', request.url));
      }
      
      // Все проверки пройдены
      return NextResponse.next();
      
    } catch (error) {
      // JWT валидация не прошла (истек, неверная подпись, и т.д.)
      console.error('JWT validation failed:', error);
      
      // Очищаем невалидный токен
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('access_token');
      return response;
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes (handled separately)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
