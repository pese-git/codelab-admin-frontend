'use client';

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

export async function logout() {
  clearAuthState();
  await fetch('/api/auth/session', { method: 'DELETE' });
}
