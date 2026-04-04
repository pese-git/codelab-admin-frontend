import { HttpClient } from './http-client';
import type { AuditEvent, PaginatedResponse, Provider } from './types';

const coreBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001';
const coreHttpClient = new HttpClient(coreBaseUrl);

export const coreClient = {
  getProviders(params?: { page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return coreHttpClient.get<PaginatedResponse<Provider>>(`/admin/llm-providers${suffix}`);
  },
  getAuditEvents(params?: { page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return coreHttpClient.get<PaginatedResponse<AuditEvent>>(`/admin/audit-log${suffix}`);
  },
};
