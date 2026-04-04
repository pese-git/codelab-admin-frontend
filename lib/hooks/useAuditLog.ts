'use client';

import { useQuery } from '@tanstack/react-query';
import { coreClient } from '@/lib/api/core-client';

type UseAuditLogParams = {
  page: number;
  limit: number;
};

export function useAuditLog(params: UseAuditLogParams) {
  return useQuery({
    queryKey: ['audit-log', params],
    queryFn: () => coreClient.getAuditEvents(params),
  });
}
