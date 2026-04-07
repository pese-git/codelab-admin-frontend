import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/**
 * Кастомный render функция для тестов с провайдерами
 */

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

interface ExtendedRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient;
}

export function renderWithProviders(
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient,
  };
}

/**
 * Моки для тестирования
 */
export const mockFetch = (response: any, options: { status?: number } = {}) => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: options.status ? options.status >= 200 && options.status < 300 : true,
      status: options.status || 200,
      json: () => Promise.resolve(response),
    })
  ) as jest.Mock;
};

export const mockFetchError = (message: string) => {
  global.fetch = jest.fn(() =>
    Promise.reject(new Error(message))
  ) as jest.Mock;
};

/**
 * Вспомогательные функции для тестов
 */

export const waitFor = async (condition: () => boolean, timeout = 3000) => {
  const startTime = Date.now();
  while (!condition()) {
    if (Date.now() - startTime > timeout) {
      throw new Error('Timeout waiting for condition');
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
};

export const delay = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mock для API responses
 */
export const createMockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  role: 'user',
  createdAt: new Date().toISOString(),
  ...overrides,
});

export const createMockUsers = (count = 3) =>
  Array.from({ length: count }, (_, i) =>
    createMockUser({ id: String(i + 1), email: `user${i + 1}@example.com` })
  );
