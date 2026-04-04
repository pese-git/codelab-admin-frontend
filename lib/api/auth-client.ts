import { HttpClient } from './http-client';
import type { PaginatedResponse, User } from './types';
import { loginWithPassword, logout, refreshAccessToken } from '@/lib/auth/client-auth';

const authBaseUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:8003';
const authHttpClient = new HttpClient(authBaseUrl);

export const authClient = {
  login: loginWithPassword,
  refresh: refreshAccessToken,
  logout,
  getUsers(params?: { page?: number; limit?: number; search?: string }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search) query.set('search', params.search);

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return authHttpClient.get<PaginatedResponse<User>>(`/admin/users${suffix}`);
  },
};
