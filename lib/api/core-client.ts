import { HttpClient } from './http-client';
import type {
  AuditEvent,
  PaginatedResponse,
  Provider,
  LLMProvider,
  CreateLLMProviderRequest,
  UpdateLLMProviderRequest,
} from './types';

const coreBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001';
const coreHttpClient = new HttpClient(coreBaseUrl);

export const coreClient = {
  /**
   * Получить список LLM провайдеров с пагинацией
   */
  getProviders(params?: { page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return coreHttpClient.get<PaginatedResponse<Provider>>(`/admin/llm-providers${suffix}`);
  },

  /**
   * Получить список событий аудита с пагинацией
   */
  getAuditEvents(params?: { page?: number; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));

    const suffix = query.toString() ? `?${query.toString()}` : '';
    return coreHttpClient.get<PaginatedResponse<AuditEvent>>(`/admin/audit-log${suffix}`);
  },

  /**
   * Создать новый LLM провайдер
   */
  async createProvider(data: CreateLLMProviderRequest): Promise<LLMProvider> {
    return coreHttpClient.post<LLMProvider>('/admin/llm-providers', data);
  },

  /**
   * Обновить LLM провайдер
   */
  async updateProvider(
    providerId: string,
    data: UpdateLLMProviderRequest
  ): Promise<LLMProvider> {
    return coreHttpClient.patch<LLMProvider>(`/admin/llm-providers/${providerId}`, data);
  },

  /**
   * Удалить LLM провайдер
   */
  async deleteProvider(providerId: string): Promise<void> {
    return coreHttpClient.delete(`/admin/llm-providers/${providerId}`);
  },

  /**
   * Протестировать LLM провайдер
   */
  async testProvider(providerId: string): Promise<{ success: boolean; message: string }> {
    return coreHttpClient.post(`/admin/llm-providers/${providerId}/test`, {});
  },
};
