import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_PREFIX = "/admin";
const LOGIN_PATH = "/login";

/**
 * Проверить наличие валидного access token
 */
function hasValidAccessToken(request: NextRequest): boolean {
  // Проверяем наличие access token в localStorage через cookie (установлен на frontend)
  // или в Authorization header
  const accessToken =
    request.cookies.get("admin_access_token")?.value ||
    request.headers.get("authorization")?.replace("Bearer ", "");

  if (!accessToken) {
    return false;
  }

  // Простая проверка: распарсить JWT и проверить exp
  try {
    const parts = accessToken.split(".");
    if (parts.length !== 3) return false;

    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);

    // Проверяем не истёк ли токен
    return payload.exp > now;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = hasValidAccessToken(request);
  const hasRefreshToken = Boolean(request.cookies.get("admin_refresh_token")?.value);

  // Защита /admin/* маршрутов
  if (pathname.startsWith(ADMIN_PREFIX)) {
    if (!hasToken && !hasRefreshToken) {
      // Нет токенов вообще → на логин
      const url = request.nextUrl.clone();
      url.pathname = LOGIN_PATH;
      return NextResponse.redirect(url);
    }

    if (!hasToken && hasRefreshToken) {
      // Access token истёк, но refresh есть
      // Позволяем загрузить страницу, useAuth hook обновит токен
      return NextResponse.next();
    }

    // Access token валиден
    return NextResponse.next();
  }

  // На логине с валидным токеном → на dashboard
  if (pathname.startsWith(LOGIN_PATH) && hasToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"]
};
