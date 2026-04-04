'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authClient } from '@/lib/api/auth-client';
import type { CreateUserRequest, UpdateUserRequest } from '@/lib/api/types';
import { message } from 'antd';

type UseUsersParams = {
  page: number;
  limit: number;
  search?: string;
};

/**
 * Получить список пользователей
 */
export function useUsers(params: UseUsersParams) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => authClient.getUsers(params),
  });
}

/**
 * Создать нового пользователя
 */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserRequest) => authClient.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пользователь успешно создан');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при создании пользователя');
    },
  });
}

/**
 * Обновить пользователя
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: UpdateUserRequest }) =>
      authClient.updateUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пользователь успешно обновлен');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при обновлении пользователя');
    },
  });
}

/**
 * Удалить пользователя
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => authClient.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пользователь успешно удален');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при удалении пользователя');
    },
  });
}
