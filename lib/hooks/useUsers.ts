'use client';

import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/lib/api/auth-client';

type UseUsersParams = {
  page: number;
  limit: number;
  search?: string;
};

export function useUsers(params: UseUsersParams) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => authClient.getUsers(params),
  });
}
