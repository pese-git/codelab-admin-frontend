'use client';

import {
  useQuery,
  useInfiniteQuery as useRQInfiniteQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseInfiniteQueryOptions,
  UseMutationOptions,
  QueryKey,
} from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

/**
 * Wrapper для useQuery с типизацией
 *
 * @example
 * ```tsx
 * const { data, isLoading } = useQueryHelper({
 *   queryKey: ['users'],
 *   queryFn: () => api.users.list(),
 * });
 * ```
 */
export function useQueryHelper<
  TData = unknown,
  TError = unknown,
>(
  options: Omit<UseQueryOptions<TData, TError>, 'queryKey'> & {
    queryKey: QueryKey;
  }
) {
  return useQuery(options);
}

/**
 * Wrapper для useInfiniteQuery с автоматической пагинацией
 *
 * @example
 * ```tsx
 * const { data, fetchNextPage, hasNextPage } = useInfiniteQueryHelper({
 *   queryKey: ['users'],
 *   queryFn: ({ pageParam = 0 }) => api.users.list(pageParam),
 *   getNextPageParam: (lastPage) => lastPage.nextCursor,
 * });
 * ```
 */
export function useInfiniteQueryHelper<
  TData = unknown,
  TError = unknown,
>(
  options: Omit<UseInfiniteQueryOptions<TData, TError>, 'queryKey'> & {
    queryKey: QueryKey;
  }
) {
  return useRQInfiniteQuery(options);
}

/**
 * Мутация с автоматическим toast уведомлением
 *
 * @example
 * ```tsx
 * const { mutate, isPending } = useMutationWithToast({
 *   mutationFn: (user) => api.users.create(user),
 *   onSuccess: () => message.success('Пользователь создан'),
 *   onError: (error) => message.error(error.message),
 * });
 * ```
 */
export function useMutationWithToast<
  TData = unknown,
  TError = unknown,
  TVariables = void,
>(
  options: UseMutationOptions<TData, TError, TVariables> & {
    successMessage?: string;
    errorMessage?: string;
  }
) {
  const { successMessage, errorMessage, ...mutationOptions } = options;

  return useMutation({
    ...mutationOptions,
    onSuccess: async (...args) => {
      if (successMessage) {
        // Toast уведомление (будет интегрировано с UI框架)
        console.log('✓ ' + successMessage);
      }
      await mutationOptions.onSuccess?.(...args);
    },
    onError: async (...args) => {
      if (errorMessage) {
        console.error('✗ ' + errorMessage);
      }
      await mutationOptions.onError?.(...args);
    },
  });
}

/**
 * Оптимистичное обновление данных
 *
 * @example
 * ```tsx
 * const { mutate } = useOptimisticUpdate({
 *   queryKey: ['users', userId],
 *   mutationFn: (updatedData) => api.users.update(userId, updatedData),
 *   getUpdateData: (oldData, newData) => ({ ...oldData, ...newData }),
 * });
 * ```
 */
export function useOptimisticUpdate<
  TData extends Record<string, any>,
  TVariables extends Record<string, any>,
>(options: {
  queryKey: QueryKey;
  mutationFn: (variables: TVariables) => Promise<TData>;
  getUpdateData: (oldData: TData | undefined, newData: TVariables) => TData;
  onSuccess?: (data: TData) => void;
  onError?: (error: unknown) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: options.mutationFn,
    onMutate: async (newData) => {
      // Отменить предыдущие запросы
      await queryClient.cancelQueries({ queryKey: options.queryKey });

      // Сохранить предыдущие данные
      const previousData = queryClient.getQueryData<TData>(options.queryKey);

      // Обновить оптимистично
      if (previousData) {
        queryClient.setQueryData(
          options.queryKey,
          options.getUpdateData(previousData, newData)
        );
      }

      return { previousData };
    },
    onError: (error, _variables, context) => {
      // Вернуть предыдущие данные при ошибке
      if (context?.previousData) {
        queryClient.setQueryData(options.queryKey, context.previousData);
      }
      options.onError?.(error);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(options.queryKey, data);
      options.onSuccess?.(data);
    },
  });
}

/**
 * Инвалидация связанных запросов
 *
 * @example
 * ```tsx
 * const { invalidate } = useQueryInvalidation();
 * await invalidate(['users']); // инвалидировать все запросы с ключом 'users'
 * ```
 */
export function useQueryInvalidation() {
  const queryClient = useQueryClient();

  const invalidate = useCallback(
    async (queryKey: QueryKey, options?: { exact?: boolean }) => {
      await queryClient.invalidateQueries({
        queryKey,
        exact: options?.exact ?? false,
      });
    },
    [queryClient]
  );

  const invalidateMultiple = useCallback(
    async (queryKeys: QueryKey[]) => {
      await Promise.all(
        queryKeys.map((key) =>
          queryClient.invalidateQueries({ queryKey: key })
        )
      );
    },
    [queryClient]
  );

  const refetch = useCallback(
    async (queryKey: QueryKey) => {
      return queryClient.refetchQueries({ queryKey });
    },
    [queryClient]
  );

  return useMemo(
    () => ({
      invalidate,
      invalidateMultiple,
      refetch,
    }),
    [invalidate, invalidateMultiple, refetch]
  );
}

/**
 * Получить кэшированные данные
 *
 * @example
 * ```tsx
 * const data = useQueryCache(['users', userId]);
 * ```
 */
export function useQueryCache<TData = unknown>(queryKey: QueryKey) {
  const queryClient = useQueryClient();
  return queryClient.getQueryData<TData>(queryKey);
}

/**
 * Установить данные в кэш
 */
export function useSetQueryCache() {
  const queryClient = useQueryClient();

  return useCallback(
    <TData,>(queryKey: QueryKey, data: TData) => {
      queryClient.setQueryData(queryKey, data);
    },
    [queryClient]
  );
}

/**
 * Статус синхронизации данных
 */
export function useIsSyncing() {
  const queryClient = useQueryClient();
  const isFetching = queryClient.isFetching();
  const isMutating = queryClient.isMutating();

  return useMemo(
    () => ({
      isSyncing: isFetching > 0 || isMutating > 0,
      isFetching: isFetching > 0,
      isMutating: isMutating > 0,
      syncCount: isFetching + isMutating,
    }),
    [isFetching, isMutating]
  );
}
