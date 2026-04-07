import type {
  User,
  CreateUserRequest,
  UpdateUserRequest,
  Role,
} from './types';

// Типы для Auth Service API
export interface AuthServiceUser {
  id: string;
  email: string;
  username: string;
  is_active: boolean;
  is_verified?: boolean;
  email_confirmed?: boolean;
  roles?: Array<{
    id: string;
    name: string;
  }>;
  created_at: string;
  updated_at: string;
  last_login_at?: string | null;
  is_deleted?: boolean;
  deleted_at?: string | null;
}

export interface AuthServiceUsersListResponse {
  items: AuthServiceUser[];  // API возвращает "items", а не "users"
  total: number;
  limit: number;
  offset: number;
  has_more?: boolean;  // Дополнительное поле из API
}

export interface AuthServiceQueryParams {
  skip?: number;
  limit?: number;
  role?: string;
  is_active?: boolean;
  search?: string;
  email?: string;
}

export interface ResetPasswordData {
  new_password: string;
}

// В browser используем Next.js API proxy route для доступа к HttpOnly cookies
// На сервере можно использовать прямой URL (но сейчас используем только client-side)
const AUTH_SERVICE_URL = typeof window !== 'undefined' 
  ? '/api/proxy' // Client-side: используем proxy
  : process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || 'http://localhost:8003'; // Server-side: прямой URL

const API_TIMEOUT = parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000', 10);

/**
 * HTTP запрос с таймаутом и обработкой ошибок
 * Использует Next.js API proxy route для доступа к HttpOnly cookies
 */
async function fetchWithAuth<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  console.log('[fetchWithAuth] Request:', {
    url,
    method: options?.method || 'GET',
    usingProxy: url.startsWith('/api/proxy'),
  });

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    console.log('[fetchWithAuth] Response:', {
      url,
      status: response.status,
      ok: response.ok,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        detail: response.statusText,
      }));
      
      console.error('[fetchWithAuth] Error response:', {
        url,
        status: response.status,
        error: errorData,
      });

      const error = new Error(
        errorData.detail || `HTTP ${response.status}: ${response.statusText}`,
      );
      (error as any).status = response.status;
      (error as any).data = errorData;
      throw error;
    }

    const data = await response.json();
    console.log('[fetchWithAuth] Success:', { url, dataReceived: !!data });
    
    return data;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error('[fetchWithAuth] Request timeout:', url);
      throw new Error('Request timeout');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Преобразование ответа Auth Service в формат приложения
 */
function transformAuthServiceUser(user: AuthServiceUser): User {
  // Извлекаем названия ролей из массива объектов ролей
  // API возвращает: roles: [{id: "...", name: "admin", display_name: "Administrator"}]
  // Нам нужно: roles: ["admin"]
  const roles = user.roles?.map(role => role.name) || [];

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    full_name: user.username, // Auth Service не отправляет full_name, используем username
    is_active: user.is_active,
    is_email_confirmed: user.email_confirmed ?? false,
    roles: roles as any, // Преобразуем строки в UserRole enum
    created_at: user.created_at,
    updated_at: user.updated_at,
    last_login_at: user.last_login_at,
    status: user.is_active ? 'active' : 'inactive',
  };
}

/**
 * Auth Service Client для работы с User Management API
 */
export const authServiceClient = {
  /**
   * Получить список всех доступных ролей
   */
  async getRoles() {
    const url = `${AUTH_SERVICE_URL}/admin/roles`;
    
    console.log('[authServiceClient] GET', url);

    const response = await fetchWithAuth<{ roles: Role[] }>(url);

    return response.roles;
  },

  /**
   * Получить список пользователей с пагинацией и фильтрацией
   */
  async getUsers(params?: AuthServiceQueryParams) {
    const searchParams = new URLSearchParams();
    
    if (params?.skip !== undefined) {
      searchParams.append('skip', String(params.skip));
    }
    if (params?.limit !== undefined) {
      searchParams.append('limit', String(params.limit));
    }
    if (params?.role) {
      searchParams.append('role', params.role);
    }
    if (params?.is_active !== undefined) {
      searchParams.append('is_active', String(params.is_active));
    }
    if (params?.search) {
      searchParams.append('search', params.search);
    }
    if (params?.email) {
      searchParams.append('email', params.email);
    }

    // Proxy route ожидает путь без /api/v1/auth префикса
    const url = `${AUTH_SERVICE_URL}/admin/users${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    
    console.log('[authServiceClient] GET', url, { params });

    const response = await fetchWithAuth<AuthServiceUsersListResponse>(url);

    // Трансформируем ответ в формат приложения
    return {
      data: response.items.map(transformAuthServiceUser),
      pagination: {
        page: Math.floor((params?.skip || 0) / (params?.limit || 10)) + 1,
        limit: params?.limit || 10,
        total: response.total,
        pages: Math.ceil(response.total / (params?.limit || 10)),
      },
    };
  },

  /**
   * Получить одного пользователя по ID
   */
  async getUser(id: string) {
    const url = `${AUTH_SERVICE_URL}/admin/users/${id}`;
    
    console.log('[authServiceClient] GET', url);

    const user = await fetchWithAuth<AuthServiceUser>(url);

    return transformAuthServiceUser(user);
  },

  /**
   * Создать нового пользователя
   */
  async createUser(data: CreateUserRequest) {
    const url = `${AUTH_SERVICE_URL}/admin/users`;
    
    console.log('[authServiceClient] POST', url, { data });

    const user = await fetchWithAuth<AuthServiceUser>(url, {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return transformAuthServiceUser(user);
  },

  /**
   * Обновить пользователя
   */
  async updateUser(id: string, data: UpdateUserRequest) {
    const url = `${AUTH_SERVICE_URL}/admin/users/${id}`;
    
    console.log('[authServiceClient] PUT', url, { data });

    const user = await fetchWithAuth<AuthServiceUser>(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });

    return transformAuthServiceUser(user);
  },

  /**
   * Удалить пользователя (soft delete)
   */
  async deleteUser(id: string) {
    const url = `${AUTH_SERVICE_URL}/admin/users/${id}`;
    
    console.log('[authServiceClient] DELETE', url);

    await fetchWithAuth(url, {
      method: 'DELETE',
    });
  },

  /**
   * Сбросить пароль пользователя
   */
  async resetPassword(id: string, data: ResetPasswordData) {
    const url = `${AUTH_SERVICE_URL}/admin/users/${id}/reset-password`;
    
    console.log('[authServiceClient] POST', url, { data });

    const user = await fetchWithAuth<AuthServiceUser>(url, {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return transformAuthServiceUser(user);
  },

  /**
   * Заблокировать пользователя
   */
  async blockUser(id: string) {
    const url = `${AUTH_SERVICE_URL}/admin/users/${id}/block`;
    
    console.log('[authServiceClient] POST', url);

    const user = await fetchWithAuth<AuthServiceUser>(url, {
      method: 'POST',
    });

    return transformAuthServiceUser(user);
  },

  /**
   * Разблокировать пользователя
   */
  async unblockUser(id: string) {
    const url = `${AUTH_SERVICE_URL}/admin/users/${id}/unblock`;
    
    console.log('[authServiceClient] POST', url);

    const user = await fetchWithAuth<AuthServiceUser>(url, {
      method: 'POST',
    });

    return transformAuthServiceUser(user);
  },
};
