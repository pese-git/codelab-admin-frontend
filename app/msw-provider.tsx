'use client';

import { PropsWithChildren, useEffect, useState } from 'react';

export function MSWProvider({ children }: PropsWithChildren) {
  const [mswReady, setMswReady] = useState(
    () => process.env.NEXT_PUBLIC_ENABLE_MSW !== 'true'
  );

  useEffect(() => {
    async function initMSW() {
      // Инициализировать MSW только если явно включен через NEXT_PUBLIC_ENABLE_MSW=true
      if (process.env.NEXT_PUBLIC_ENABLE_MSW === 'true' && process.env.NODE_ENV === 'development') {
        try {
          // Попытаться загрузить реальный MSW worker если он доступен
          // Иначе использовать условную инициализацию через enableMocking()
          const { enableMocking } = await import('@/lib/mocks/browser');
          await enableMocking();
          console.log('[MSW] Mock Service Worker initialized via enableMocking()');
        } catch (error) {
          console.warn('[MSW] Failed to initialize MSW:', error);
        }
      } else {
        console.log('[API] Using real Auth Service API (NEXT_PUBLIC_ENABLE_MSW=false)');
      }
      
      setMswReady(true);
    }

    initMSW();
  }, []);

  if (!mswReady) {
    return null;
  }

  return <>{children}</>;
}
