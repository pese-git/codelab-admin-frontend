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
          issuer: process.env.NEXT_PUBLIC_JWT_ISSUER || 'http://localhost:8003',
          audience: process.env.NEXT_PUBLIC_JWT_AUDIENCE || 'codelab-api',
        });
        // Токен валиден, редирект на admin
        return NextResponse.redirect(new URL('/admin', request.url));
      } catch (error: any) {
        // Токен невалиден, разрешаем доступ к login
        console.warn('Invalid token on public route:', error?.code || error?.message);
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
        issuer: process.env.NEXT_PUBLIC_JWT_ISSUER || 'http://localhost:8003',
        audience: process.env.NEXT_PUBLIC_JWT_AUDIENCE || 'codelab-api',
      });
      
      // Проверка ролей - требуется роль admin (из Auth Service API)
      const roles = (payload.roles as string[]) || [];
      
      const hasAdminRole = roles.some(role => 
        ['admin', 'moderator'].includes(role)
      );
      
      if (!hasAdminRole) {
        console.warn('Access denied: user does not have admin role', {
          userId: payload.sub,
          roles: roles,
        });
        return NextResponse.redirect(new URL('/forbidden', request.url));
      }
      
      // Все проверки пройдены
      return NextResponse.next();
      
    } catch (error: any) {
      // Специальная обработка JWKS timeout
      if (error?.code === 'ERR_JWKS_TIMEOUT') {
        console.error('[JWKS] Timeout error - auth service may be unavailable:', error);
        
        // В development режиме пропускаем валидацию подписи
        if (process.env.NODE_ENV === 'development') {
          console.warn('[JWKS] Development mode: skipping JWT signature verification due to timeout');
          
          try {
            // Декодируем токен без проверки подписи
            const parts = token.split('.');
            if (parts.length !== 3) {
              throw new Error('Invalid JWT format');
            }
            
            const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
            
            // Проверяем базовые claims
            if (payload.exp && payload.exp < Date.now() / 1000) {
              console.warn('[JWKS] Token expired');
              const response = NextResponse.redirect(new URL('/login', request.url));
              response.cookies.delete('access_token');
              return response;
            }
            
            // Проверяем роли
            const roles = (payload.roles as string[]) || [];
            const hasAdminRole = roles.some(role => ['admin', 'moderator'].includes(role));
            
            if (!hasAdminRole) {
              console.warn('[JWKS] Access denied: user does not have admin role');
              return NextResponse.redirect(new URL('/forbidden', request.url));
            }
            
            console.log('[JWKS] Development mode: token validated without signature check');
            return NextResponse.next();
          } catch (decodeError) {
            console.error('[JWKS] Failed to decode token:', decodeError);
            const response = NextResponse.redirect(new URL('/login', request.url));
            response.cookies.delete('access_token');
            return response;
          }
        }
        
        // В production редиректим на login
        const response = NextResponse.redirect(new URL('/login', request.url));
        response.cookies.delete('access_token');
        return response;
      }
      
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
