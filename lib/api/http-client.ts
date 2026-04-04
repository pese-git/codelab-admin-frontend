import type { ApiError } from './types';
import { getAccessToken, refreshAccessToken } from '@/lib/auth/client-auth';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  retryOnAuthError?: boolean;
};

export class HttpClient {
  constructor(private readonly baseUrl: string) {}

  get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }

  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'PATCH', body });
  }

  delete<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) {
    return this.request<T>(path, { ...options, method: 'DELETE' });
  }

  private async request<T>(path: string, options: RequestOptions): Promise<T> {
    const { method = 'GET', body, headers, signal, retryOnAuthError = true } = options;
    const token = getAccessToken();

    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      signal,
    });

    if (response.status === 401 && retryOnAuthError) {
      const newToken = await refreshAccessToken();

      return this.request<T>(path, {
        ...options,
        retryOnAuthError: false,
        headers: {
          ...headers,
          Authorization: `Bearer ${newToken}`,
        },
      });
    }

    if (!response.ok) {
      let payload: unknown;

      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      const error: ApiError = {
        status: response.status,
        message: response.statusText || 'Request failed',
        details: payload,
      };

      throw error;
    }

    if (response.status === 204) {
      return {} as T;
    }

    return (await response.json()) as T;
  }
}
