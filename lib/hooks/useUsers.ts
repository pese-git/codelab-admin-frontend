'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CreateUserRequest, UpdateUserRequest, User, PaginatedResponse } from '@/lib/api/types';
import { message } from 'antd';
import { authServiceClient } from '@/lib/api/auth-service-client';

type UseUsersParams = {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  is_active?: boolean;
};

/**
 * Получить список пользователей с пагинацией и фильтрацией из Auth Service
 */
export function useUsers(params: UseUsersParams = {}) {
  const limit = params.limit || 10;
  const page = params.page || 1;
  const skip = (page - 1) * limit;

  return useQuery({
    queryKey: ['users', params],
    queryFn: async () => {
      console.log('[useUsers] Fetching users from Auth Service', { params, skip, limit });
      
      try {
        const response = await authServiceClient.getUsers({
          skip,
          limit,
          search: params.search,
          role: params.role,
          is_active: params.is_active,
        });
        
        console.log('[useUsers] Received data:', response);
        
        return response as PaginatedResponse<User>;
      } catch (error: any) {
        console.error('[useUsers] Failed to fetch users:', error);
        throw error;
      }
    },
  });
}

/**
 * Получить одного пользователя
 */
export function useUser(userId: string) {
  return useQuery({
    queryKey: ['users', userId],
    queryFn: async () => {
      try {
        return await authServiceClient.getUser(userId);
      } catch (error: any) {
        console.error('[useUser] Failed to fetch user:', error);
        throw new Error('Failed to fetch user');
      }
    },
    enabled: !!userId,
  });
}

/**
 * Создать нового пользователя
 */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateUserRequest) => {
      try {
        return await authServiceClient.createUser(data);
      } catch (error: any) {
        console.error('[useCreateUser] Failed to create user:', error);
        throw error;
      }
    },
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
    mutationFn: async ({ userId, data }: { userId: string; data: UpdateUserRequest }) => {
      try {
        return await authServiceClient.updateUser(userId, data);
      } catch (error: any) {
        console.error('[useUpdateUser] Failed to update user:', error);
        throw error;
      }
    },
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
    mutationFn: async (userId: string) => {
      try {
        return await authServiceClient.deleteUser(userId);
      } catch (error: any) {
        console.error('[useDeleteUser] Failed to delete user:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пользователь успешно удален');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при удалении пользователя');
    },
  });
}

/**
 * Сбросить пароль пользователю
 */
export function useResetPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      password,
    }: {
      userId: string;
      password: string;
      sendEmail?: boolean;
    }) => {
      try {
        return await authServiceClient.resetPassword(userId, { new_password: password });
      } catch (error: any) {
        console.error('[useResetPassword] Failed to reset password:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пароль успешно сброшен');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при сбросе пароля');
    },
  });
}

/**
 * Заблокировать пользователя
 */
export function useBlockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      try {
        return await authServiceClient.blockUser(userId);
      } catch (error: any) {
        console.error('[useBlockUser] Failed to block user:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пользователь успешно заблокирован');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при блокировке пользователя');
    },
  });
}

/**
 * Разблокировать пользователя
 */
export function useUnblockUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      try {
        return await authServiceClient.unblockUser(userId);
      } catch (error: any) {
        console.error('[useUnblockUser] Failed to unblock user:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      message.success('Пользователь успешно разблокирован');
    },
    onError: (error: any) => {
      message.error(error.message || 'Ошибка при разблокировке пользователя');
    },
  });
}
