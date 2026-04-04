import { JWTClaims, UserRole } from '@/lib/api/types';

/**
 * Распарсить JWT токен и получить claims
 */
export function parseJWT(token: string): JWTClaims | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload) as JWTClaims;
  } catch (error) {
    console.error('Ошибка парсинга JWT:', error);
    return null;
  }
}

/**
 * Проверить истек ли срок действия токена
 */
export function isTokenExpired(token: string): boolean {
  const claims = parseJWT(token);
  if (!claims) return true;

  return Date.now() >= claims.exp * 1000;
}

/**
 * Получить количество миллисекунд до истечения токена
 */
export function getTokenExpiresIn(token: string): number {
  const claims = parseJWT(token);
  if (!claims) return 0;

  return Math.max(0, claims.exp * 1000 - Date.now());
}

/**
 * Проверить есть ли у пользователя указанная роль
 */
export function hasRole(token: string, role: UserRole): boolean {
  const claims = parseJWT(token);
  if (!claims) return false;

  return claims.roles.includes(role);
}

/**
 * Проверить есть ли у пользователя хотя бы одна из указанных ролей
 */
export function hasAnyRole(token: string, roles: UserRole[]): boolean {
  const claims = parseJWT(token);
  if (!claims) return false;

  return roles.some((role) => claims.roles.includes(role));
}

/**
 * Проверить есть ли у пользователя указанное разрешение
 */
export function hasPermission(token: string, permission: string): boolean {
  const claims = parseJWT(token);
  if (!claims) return false;

  return claims.permissions.includes(permission);
}
