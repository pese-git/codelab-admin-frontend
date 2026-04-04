'use client';

import { Button, Dropdown, Layout, Space, Typography } from 'antd';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authClient } from '@/lib/api/auth-client';

const { Header: AntHeader } = Layout;

export function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const title =
    pathname === '/admin/dashboard'
      ? 'Dashboard'
      : pathname === '/admin/users'
        ? 'Users'
        : pathname === '/admin/llm-providers'
          ? 'LLM Providers'
          : pathname === '/admin/audit-log'
            ? 'Audit Log'
            : pathname === '/admin/settings'
              ? 'Settings'
              : 'Admin';

  const menuItems = [
    {
      key: 'home',
      label: <Link href="/">Главная</Link>,
    },
    {
      key: 'logout',
      label: 'Выйти',
      onClick: async () => {
        await authClient.logout();
        router.push('/login');
      },
    },
  ];

  return (
    <AntHeader className="admin-header">
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {title}
        </Typography.Title>
        <Dropdown menu={{ items: menuItems }} trigger={['click']}>
          <Button>Admin</Button>
        </Dropdown>
      </Space>
    </AntHeader>
  );
}
