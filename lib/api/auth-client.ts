import { HttpClient } from './http-client';
import type {
  PaginatedResponse,
  User,
  Session,
  AuditLogEntry,
  CreateUserRequest,
  UpdateUserRequest,
  AuditLogFilterParams,
} from './types';
import { loginWithPassword, logout, refreshAccessToken } from '@/lib/auth/client-auth';

const authBaseUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:8003';
const authHttpClient = new HttpClient(authBaseUrl);

export const authClient = {
  login: loginWithPassword,
  refresh: refreshAccessToken,
  logout,

  /**
   * Получить список пользователей с фильтрацией и пагинацией
   */
  getUsers(params?: { page?: number; limit?: number; search?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return authHttpClient.get<PaginatedResponse<User>>(`/admin/users${suffix}`);
  },

  /**
   * Создать нового пользователя
   */
  async createUser(data: CreateUserRequest): Promise<User> {
    return authHttpClient.post<User>('/admin/users', data);
  },

  /**
   * Обновить пользователя
   */
  async updateUser(userId: string, data: UpdateUserRequest): Promise<User> {
    return authHttpClient.patch<User>(`/admin/users/${userId}`, data);
  },

  /**
   * Удалить пользователя
   */
  async deleteUser(userId: string): Promise<void> {
    return authHttpClient.delete(`/admin/users/${userId}`);
  },

  /**
   * Получить активные сессии пользователя
   */
  async getUserSessions(userId: string): Promise<Session[]> {
    return authHttpClient.get<Session[]>(`/admin/users/${userId}/sessions`);
  },

  /**
   * Отозвать сессию пользователя
   */
  async revokeSession(sessionId: string): Promise<void> {
    return authHttpClient.delete(`/admin/sessions/${sessionId}`);
  },

  /**
   * Получить журнал аудита с фильтрацией и пагинацией
   */
  async getAuditLog(params: AuditLogFilterParams): Promise<PaginatedResponse<AuditLogEntry>> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.page_size) query.set('page_size', String(params.page_size));
    if (params.user_id) query.set('user_id', params.user_id);
    if (params.action) query.set('action', params.action);
    if (params.resource_type) query.set('resource_type', params.resource_type);
    if (params.date_from) query.set('date_from', params.date_from);
    if (params.date_to) query.set('date_to', params.date_to);

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return authHttpClient.get<PaginatedResponse<AuditLogEntry>>(`/admin/audit-log${suffix}`);
  },
};
