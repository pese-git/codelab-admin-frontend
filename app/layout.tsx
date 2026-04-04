import type { Metadata } from 'next';
import './globals.css';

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
      <body>{children}</body>
    </html>
  );
}
