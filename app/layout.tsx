import type { Metadata } from 'next';
import 'antd/dist/reset.css';
import './globals.css';
import { AppProviders } from './providers';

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
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
