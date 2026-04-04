'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { coreClient } from '@/lib/api/core-client';
import type { CreateLLMProviderRequest, UpdateLLMProviderRequest } from '@/lib/api/types';
import { message } from 'antd';

type UseProvidersParams = {
  page: number;
  limit: number;
};

/**
 * Получить список LLM провайдеров
 */
export function useProviders(params: UseProvidersParams) {
  return useQuery({
    queryKey: ['llm-providers', params],
    queryFn: () => coreClient.getProviders(params),
  });
}

/**
 * Создать новый LLM провайдер
 */
export function useCreateProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateLLMProviderRequest) => coreClient.createProvider(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      message.success('LLM провайдер успешно создан');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при создании LLM провайдера');
    },
  });
}

/**
 * Обновить LLM провайдер
 */
export function useUpdateProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ providerId, data }: { providerId: string; data: UpdateLLMProviderRequest }) =>
      coreClient.updateProvider(providerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      message.success('LLM провайдер успешно обновлен');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при обновлении LLM провайдера');
    },
  });
}

/**
 * Удалить LLM провайдер
 */
export function useDeleteProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (providerId: string) => coreClient.deleteProvider(providerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      message.success('LLM провайдер успешно удален');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при удалении LLM провайдера');
    },
  });
}

/**
 * Протестировать LLM провайдер
 */
export function useTestProvider() {
  return useMutation({
    mutationFn: (providerId: string) => coreClient.testProvider(providerId),
    onSuccess: (result) => {
      if (result.success) {
        message.success('Провайдер работает корректно');
      } else {
        message.warning(result.message || 'Ошибка при тестировании провайдера');
      }
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при тестировании провайдера');
    },
  });
}
