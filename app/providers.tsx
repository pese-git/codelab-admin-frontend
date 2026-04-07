'use client';

import '@ant-design/v5-patch-for-react-19';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { PropsWithChildren, useEffect, useState } from 'react';
import { AuthProvider } from '@/lib/auth/auth-context';
import { enableMocking } from '@/lib/mocks/browser';

export function AppProviders({ children }: PropsWithChildren) {

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  // Инициализировать MSW если требуется
  useEffect(() => {
    enableMocking()
      .then(() => {
        console.log('[Providers] MSW initialization completed');
      })
      .catch((error) => {
        console.error('[Providers] MSW initialization failed:', error);
        // Продолжаем работу с реальным API
      });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={ruRU}>
        <AuthProvider>{children}</AuthProvider>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
