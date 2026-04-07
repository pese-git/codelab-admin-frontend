'use client';

import { useQuery } from '@tanstack/react-query';
import { authServiceClient } from '@/lib/api/auth-service-client';
import type { Role } from '@/lib/api/types';

/**
 * Hook для получения списка ролей из Auth Service API
 * Автоматически кэширует результаты и переиспользует их
 */
export function useRoles() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      console.log('[useRoles] Fetching roles from API');
      const roles = await authServiceClient.getRoles();
      console.log('[useRoles] Roles fetched successfully:', roles);
      return roles;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });
}

/**
 * Преобразует список ролей для использования в Ant Design Select
 */
export function transformRolesToSelectOptions(roles: Role[]) {
  return roles.map((role) => ({
    label: role.display_name,
    value: role.name,
    title: role.description,
  }));
}
