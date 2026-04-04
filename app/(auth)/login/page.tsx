'use client';

import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authClient } from '@/lib/api/auth-client';

type LoginForm = {
  username: string;
  password: string;
};

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onFinish = async (values: LoginForm) => {
    setLoading(true);
    setError(null);

    try {
      if (!values.username || !values.password) {
        throw new Error('Введите username и пароль');
      }

      await authClient.login(values.username, values.password);
      const nextPath = new URLSearchParams(window.location.search).get('next') || '/admin/dashboard';
      router.push(nextPath);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <Card className="auth-card" variant="borderless">
        <Typography.Title level={2}>Вход в CodeLab Admin</Typography.Title>
        <Typography.Paragraph type="secondary">
          Используйте учетные данные администратора для доступа к панели управления.
        </Typography.Paragraph>

        {error ? <Alert type="error" message={error} style={{ marginBottom: 16 }} /> : null}

        <Form<LoginForm> layout="vertical" onFinish={onFinish}>
          <Form.Item label="Username" name="username" rules={[{ required: true, min: 3 }]}>
            <Input autoComplete="username" placeholder="admin" />
          </Form.Item>

          <Form.Item label="Пароль" name="password" rules={[{ required: true, min: 6 }]}>
            <Input.Password autoComplete="current-password" placeholder="Введите пароль" />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={loading} block>
            Войти
          </Button>
        </Form>
      </Card>
    </main>
  );
}
