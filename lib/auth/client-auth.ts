'use client';

import { JWTClaims, UserRole } from '@/lib/api/types';

/**
 * Проверить есть ли у пользователя указанная роль
 */
export function hasRole(claims: JWTClaims | null, role: UserRole): boolean {
  if (!claims) return false;
  return claims.roles.includes(role);
}

/**
 * Проверить есть ли у пользователя хотя бы одна из указанных ролей
 */
export function hasAnyRole(claims: JWTClaims | null, roles: UserRole[]): boolean {
  if (!claims) return false;
  return roles.some((role) => claims.roles.includes(role));
}

/**
 * Проверить есть ли у пользователя указанное разрешение
 */
export function hasPermission(claims: JWTClaims | null, permission: string): boolean {
  if (!claims) return false;
  return claims.permissions.includes(permission);
}
