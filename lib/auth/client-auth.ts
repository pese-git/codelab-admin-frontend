'use client';

import { JWTClaims, UserRole } from '@/lib/api/types';
import { parseJWT, isTokenExpired, getTokenExpiresIn } from './jwt-utils';

type OAuthTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
};

let accessToken: string | null = null;
let refreshToken: string | null = null;
let refreshPromise: Promise<string> | null = null;
let refreshIfNeededTimeout: ReturnType<typeof setTimeout> | null = null;

const CLIENT_ID = 'codelab-admin';
const OAUTH_SCOPE = process.env.NEXT_PUBLIC_AUTH_SCOPE || '';

function parseOAuthError(payload: unknown, fallback: string) {
  if (typeof payload === 'object' && payload !== null && 'error_description' in payload) {
    const description = (payload as { error_description?: string }).error_description;
    if (typeof description === 'string' && description.length > 0) {
      return description;
    }
  }

  return fallback;
}

async function saveAccessTokenCookie(token: string, expiresIn: number) {
  await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken: token, expiresIn }),
  });
}

export function getAccessToken() {
  return accessToken;
}

export function clearAuthState() {
  accessToken = null;
  refreshToken = null;
}

export async function loginWithPassword(username: string, password: string) {
  const response = await fetch('/api/auth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      grant_type: 'password',
      client_id: CLIENT_ID,
      username,
      password,
      refresh_token: '',
      scope: OAUTH_SCOPE,
    }),
  });

  const payload = (await response.json()) as OAuthTokenResponse | Record<string, unknown>;

  if (!response.ok) {
    throw new Error(parseOAuthError(payload, 'Ошибка аутентификации'));
  }

  const tokenPayload = payload as OAuthTokenResponse;
  accessToken = tokenPayload.access_token;
  refreshToken = tokenPayload.refresh_token || null;

  await saveAccessTokenCookie(tokenPayload.access_token, tokenPayload.expires_in);

  return tokenPayload;
}

export async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  if (!refreshToken) {
    throw new Error('Refresh token is missing');
  }

  refreshPromise = (async () => {
    const response = await fetch('/api/auth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'refresh_token',
        client_id: CLIENT_ID,
        refresh_token: refreshToken as string,
        scope: OAUTH_SCOPE,
      }),
    });

    const payload = (await response.json()) as OAuthTokenResponse | Record<string, unknown>;

    if (!response.ok) {
      clearAuthState();
      throw new Error(parseOAuthError(payload, 'Сессия истекла'));
    }

    const tokenPayload = payload as OAuthTokenResponse;
    accessToken = tokenPayload.access_token;
    refreshToken = tokenPayload.refresh_token || refreshToken;

    await saveAccessTokenCookie(tokenPayload.access_token, tokenPayload.expires_in);

    return tokenPayload.access_token;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

/**
 * Получить claims из JWT токена
 */
export function getClaims(): JWTClaims | null {
  const token = getAccessToken();
  if (!token) return null;
  return parseJWT(token);
}

/**
 * Получить роли пользователя из токена
 */
export function getUserRoles(): UserRole[] {
  const claims = getClaims();
  return claims?.roles || [];
}

/**
 * Проверить есть ли у пользователя указанная роль
 */
export function hasRole(role: UserRole): boolean {
  return getUserRoles().includes(role);
}

/**
 * Проверить есть ли у пользователя хотя бы одна из указанных ролей
 */
export function hasAnyRole(roles: UserRole[]): boolean {
  const userRoles = getUserRoles();
  return roles.some((role) => userRoles.includes(role));
}

/**
 * Проверить есть ли у пользователя указанное разрешение
 */
export function hasPermission(permission: string): boolean {
  const claims = getClaims();
  return claims?.permissions.includes(permission) || false;
}

/**
 * Проверить аутентифицирован ли пользователь
 */
export function isAuthenticated(): boolean {
  const token = getAccessToken();
  if (!token) return false;
  return !isTokenExpired(token);
}

/**
 * Проактивно обновить токен если он близко к истечению
 */
export async function refreshIfNeeded(): Promise<void> {
  const token = getAccessToken();
  if (!token) return;

  const expiresIn = getTokenExpiresIn(token);
  const REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes

  if (expiresIn < REFRESH_THRESHOLD && expiresIn > 0) {
    // Очистить предыдущий таймаут если он был
    if (refreshIfNeededTimeout) {
      clearTimeout(refreshIfNeededTimeout);
    }

    try {
      await refreshAccessToken();
      // Запланировать следующую проверку через 1 минуту
      refreshIfNeededTimeout = setTimeout(refreshIfNeeded, 60 * 1000);
    } catch (error) {
      console.error('Ошибка обновления токена:', error);
      clearAuthState();
      throw error;
    }
  } else if (expiresIn > 0) {
    // Запланировать проверку на 5 минут до истечения
    const checkAfter = Math.max(0, expiresIn - REFRESH_THRESHOLD);
    if (refreshIfNeededTimeout) {
      clearTimeout(refreshIfNeededTimeout);
    }
    refreshIfNeededTimeout = setTimeout(refreshIfNeeded, checkAfter);
  }
}

/**
 * Очистить таймаут обновления токена
 */
export function clearRefreshTimeout(): void {
  if (refreshIfNeededTimeout) {
    clearTimeout(refreshIfNeededTimeout);
    refreshIfNeededTimeout = null;
  }
}

export async function logout() {
  clearAuthState();
  clearRefreshTimeout();
  await fetch('/api/auth/session', { method: 'DELETE' });
}
