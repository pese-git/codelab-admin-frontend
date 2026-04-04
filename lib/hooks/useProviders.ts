'use client';

import { useQuery } from '@tanstack/react-query';
import { coreClient } from '@/lib/api/core-client';

type UseProvidersParams = {
  page: number;
  limit: number;
};

export function useProviders(params: UseProvidersParams) {
  return useQuery({
    queryKey: ['llm-providers', params],
    queryFn: () => coreClient.getProviders(params),
  });
}
