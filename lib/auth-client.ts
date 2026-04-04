/**
 * Auth Service Client
 * Работает с OAuth2 эндпоинтами auth-service
 */

import { z } from "zod";

const AUTH_SERVICE_URL = process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || "http://localhost:8003";

// Schemas для валидации ответов
const tokenResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.literal("bearer"),
  expires_in: z.number(),
  scope: z.string().optional().nullable(),
  session_id: z.string().optional().nullable(),
});

const tokenErrorSchema = z.object({
  error: z.string(),
  error_description: z.string().optional(),
  error_uri: z.string().optional(),
});

export type TokenResponse = z.infer<typeof tokenResponseSchema>;
export type TokenError = z.infer<typeof tokenErrorSchema>;

/**
 * Получить токены через Password Grant
 */
export async function getTokensByPassword(
  username: string,
  password: string,
  clientId: string = "codelab-admin-frontend"
): Promise<{ success: true; data: TokenResponse } | { success: false; error: TokenError }> {
  try {
    const formData = new URLSearchParams();
    formData.append("grant_type", "password");
    formData.append("client_id", clientId);
    formData.append("username", username);
    formData.append("password", password);
    formData.append("scope", "api:read api:write");

    const response = await fetch(`${AUTH_SERVICE_URL}/api/v1/auth/oauth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      const error = tokenErrorSchema.parse(data);
      return { success: false, error };
    }

    const tokens = tokenResponseSchema.parse(data);
    return { success: true, data: tokens };
  } catch (error) {
    console.error("Failed to get tokens:", error);
    return {
      success: false,
      error: {
        error: "network_error",
        error_description: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

/**
 * Обновить токены через Refresh Token Grant
 */
export async function refreshTokens(
  refreshToken: string,
  clientId: string = "codelab-admin-frontend"
): Promise<{ success: true; data: TokenResponse } | { success: false; error: TokenError }> {
  try {
    const formData = new URLSearchParams();
    formData.append("grant_type", "refresh_token");
    formData.append("client_id", clientId);
    formData.append("refresh_token", refreshToken);

    const response = await fetch(`${AUTH_SERVICE_URL}/api/v1/auth/oauth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      const error = tokenErrorSchema.parse(data);
      return { success: false, error };
    }

    const tokens = tokenResponseSchema.parse(data);
    return { success: true, data: tokens };
  } catch (error) {
    console.error("Failed to refresh tokens:", error);
    return {
      success: false,
      error: {
        error: "network_error",
        error_description: error instanceof Error ? error.message : "Unknown error",
      },
    };
  }
}

/**
 * Получить публичные ключи для валидации JWT (JWKS)
 */
export async function getJWKS(): Promise<{ keys: any[] } | null> {
  try {
    const response = await fetch(`${AUTH_SERVICE_URL}/.well-known/jwks.json`, {
      headers: {
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      console.error("Failed to fetch JWKS:", response.status);
      return null;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch JWKS:", error);
    return null;
  }
}
