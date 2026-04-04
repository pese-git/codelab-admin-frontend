/**
 * useAuth Hook
 * Управление аутентификацией, токенами и сеансом
 */

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getTokensByPassword, refreshTokens, TokenResponse } from "@/lib/auth-client";
import { isTokenExpired, parseJWT, JWTPayload } from "@/lib/jwt";

export interface AuthState {
  isLoading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: JWTPayload | null;
  error: string | null;
}

const STORAGE_KEYS = {
  ACCESS_TOKEN: "auth_access_token",
  REFRESH_TOKEN: "auth_refresh_token",
  SESSION_ID: "auth_session_id",
};

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 24 * 60 * 60, // 24 часа для refresh token
};

/**
 * Установить токены в cookies
 */
function setTokensCookie(tokens: TokenResponse) {
  // Access token: Short-lived, передаётся в запросах
  // Refresh token: Long-lived, хранится в secure cookie
  const expiresIn = tokens.expires_in || 900; // 15 минут по умолчанию
  const refreshExpiresIn = 30 * 24 * 60 * 60; // 30 дней

  // Для access token используем localStorage (временное хранилище, очищается при закрытии tab)
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access_token);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh_token);
    if (tokens.session_id) {
      localStorage.setItem(STORAGE_KEYS.SESSION_ID, tokens.session_id);
    }
  }

  // Для refresh token также устанавливаем secure cookie через сервер
  document.cookie = `admin_refresh_token=${tokens.refresh_token}; path=/; max-age=${refreshExpiresIn}; samesite=strict`;
  // Access token в cookie для простоты (в production использовать только Authorization header)
  document.cookie = `admin_access_token=${tokens.access_token}; path=/; max-age=${expiresIn}; samesite=strict`;
}

/**
 * Получить токены из хранилища
 */
function getStoredTokens() {
  if (typeof window === "undefined") {
    return { accessToken: null, refreshToken: null, sessionId: null };
  }

  return {
    accessToken: localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
    refreshToken: localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
    sessionId: localStorage.getItem(STORAGE_KEYS.SESSION_ID),
  };
}

/**
 * Очистить токены из хранилища
 */
function clearStoredTokens() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
  }

  document.cookie = `admin_access_token=; path=/; max-age=0`;
  document.cookie = `admin_refresh_token=; path=/; max-age=0`;
  document.cookie = `admin_token=; path=/; max-age=0`; // Старый формат
}

export function useAuth() {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isAuthenticated: false,
    accessToken: null,
    refreshToken: null,
    user: null,
    error: null,
  });

  // Проверить сохранённый токен при загрузке
  useEffect(() => {
    const { accessToken, refreshToken } = getStoredTokens();

    if (accessToken && !isTokenExpired(accessToken)) {
      const payload = parseJWT(accessToken);
      setState({
        isLoading: false,
        isAuthenticated: true,
        accessToken,
        refreshToken,
        user: payload,
        error: null,
      });
    } else if (refreshToken) {
      // Попытаться обновить токен если access истёк, но refresh есть
      refreshAccessToken(refreshToken);
    } else {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // Обновить access token
  const refreshAccessToken = useCallback(
    async (refreshToken: string) => {
      try {
        const result = await refreshTokens(refreshToken);

        if (result.success) {
          setTokensCookie(result.data);
          const payload = parseJWT(result.data.access_token);
          setState({
            isLoading: false,
            isAuthenticated: true,
            accessToken: result.data.access_token,
            refreshToken: result.data.refresh_token,
            user: payload,
            error: null,
          });
        } else {
          // Refresh токен истёк или неверен
          clearStoredTokens();
          setState({
            isLoading: false,
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            user: null,
            error: "Session expired. Please login again.",
          });
          router.push("/login");
        }
      } catch (error) {
        console.error("Failed to refresh token:", error);
        clearStoredTokens();
        setState({
          isLoading: false,
          isAuthenticated: false,
          accessToken: null,
          refreshToken: null,
          user: null,
          error: "Failed to refresh session",
        });
        router.push("/login");
      }
    },
    [router]
  );

  // Проверять истечение access token каждые 5 минут
  useEffect(() => {
    if (!state.accessToken || !state.refreshToken) return;

    const interval = setInterval(() => {
      if (isTokenExpired(state.accessToken!)) {
        refreshAccessToken(state.refreshToken!);
      }
    }, 5 * 60 * 1000); // 5 минут

    return () => clearInterval(interval);
  }, [state.accessToken, state.refreshToken, refreshAccessToken]);

  // Логин
  const login = useCallback(
    async (username: string, password: string) => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const result = await getTokensByPassword(username, password);

        if (result.success) {
          setTokensCookie(result.data);
          const payload = parseJWT(result.data.access_token);
          setState({
            isLoading: false,
            isAuthenticated: true,
            accessToken: result.data.access_token,
            refreshToken: result.data.refresh_token,
            user: payload,
            error: null,
          });
          router.push("/admin/dashboard");
          return { success: true };
        } else {
          const errorMsg = result.error.error_description || result.error.error;
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: errorMsg,
          }));
          return { success: false, error: errorMsg };
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Login failed";
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: errorMsg,
        }));
        return { success: false, error: errorMsg };
      }
    },
    [router]
  );

  // Логаут
  const logout = useCallback(async () => {
    clearStoredTokens();
    setState({
      isLoading: false,
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      user: null,
      error: null,
    });
    router.push("/login");
  }, [router]);

  return {
    ...state,
    login,
    logout,
    refreshAccessToken,
  };
}
