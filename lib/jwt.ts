/**
 * JWT utilities
 * Парсинг и валидация JWT токенов
 */

export interface JWTPayload {
  iss: string;
  sub: string;
  aud: string;
  exp: number;
  iat: number;
  nbf: number;
  jti: string;
  type: "access" | "refresh";
  client_id: string;
  scope?: string;
}

/**
 * Распарсить JWT и вернуть payload (БЕЗ проверки подписи)
 * Используется для получения информации из токена на frontend
 * Проверка подписи должна выполняться на backend через JWKS
 */
export function parseJWT(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      console.error("Invalid JWT format");
      return null;
    }

    const payload = JSON.parse(atob(parts[1]));
    return payload as JWTPayload;
  } catch (error) {
    console.error("Failed to parse JWT:", error);
    return null;
  }
}

/**
 * Проверить, истёк ли токен
 */
export function isTokenExpired(token: string): boolean {
  const payload = parseJWT(token);
  if (!payload) return true;

  const now = Math.floor(Date.now() / 1000);
  // Добавляем 60 секунд буфера для обновления до истечения
  return payload.exp < now + 60;
}

/**
 * Получить оставшееся время жизни токена (в секундах)
 */
export function getTokenExpiresIn(token: string): number {
  const payload = parseJWT(token);
  if (!payload) return -1;

  const now = Math.floor(Date.now() / 1000);
  return Math.max(0, payload.exp - now);
}

/**
 * Извлечь user ID из access token
 */
export function getUserIdFromToken(token: string): string | null {
  const payload = parseJWT(token);
  return payload?.sub || null;
}

/**
 * Извлечь тип токена (access или refresh)
 */
export function getTokenType(token: string): "access" | "refresh" | null {
  const payload = parseJWT(token);
  return payload?.type || null;
}
