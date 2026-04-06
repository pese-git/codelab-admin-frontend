'use client';

import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { useState } from 'react';
import { useAuth } from '@/lib/auth/auth-context';

type LoginForm = {
  username: string;
  password: string;
};

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();

  const onFinish = async (values: LoginForm) => {
    setLoading(true);
    setError(null);

    try {
      if (!values.username || !values.password) {
        throw new Error('Введите username и пароль');
      }

      // Получаем токен через OAuth2 password grant
      const response = await fetch('/api/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grant_type: 'password',
          client_id: 'codelab-admin',
          username: values.username,
          password: values.password,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error_description || 'Ошибка авторизации');
      }

      const data = await response.json();

      // Сохраняем токен через AuthContext
      await login(data.access_token);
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

          <Form.Item label="Пароль" name="password" rules={[{ required: true, min: 5 }]}>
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
