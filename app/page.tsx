"use client";

import { Button, Card, Space, Typography } from 'antd';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="landing-page">
      <Card className="landing-card" variant="borderless">
        <Typography.Title>Панель управления Codelab</Typography.Title>
        <Typography.Paragraph>
          Базовый каркас админки готов: авторизация, защищенные маршруты и основные разделы MVP.
        </Typography.Paragraph>
        <Space>
          <Link href="/login">
            <Button type="primary">Login</Button>
          </Link>
          <Link href="/admin/dashboard">
            <Button>Open Admin</Button>
          </Link>
        </Space>
      </Card>
    </main>
  );
}
