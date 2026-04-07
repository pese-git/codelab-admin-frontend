import type { Metadata } from 'next';
import 'antd/dist/reset.css';
import './globals.css';
import { AppProviders } from './providers';
import { MSWProvider } from './msw-provider';

export const metadata: Metadata = {
  title: 'Codelab Admin',
  description: 'Административная панель управления системой Codelab',
};

/**
 * Корневой layout приложения
 * Определяет общую структуру HTML документа
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>
        <MSWProvider>
          <AppProviders>{children}</AppProviders>
        </MSWProvider>
      </body>
    </html>
  );
}
