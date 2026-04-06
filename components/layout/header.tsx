'use client';

import { Avatar, Dropdown, Layout, Space, Typography } from 'antd';
import { LogoutOutlined, UserOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth/auth-context';
import type { MenuProps } from 'antd';

const { Header: AntHeader } = Layout;

export function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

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

  const menuItems: MenuProps['items'] = [
    {
      key: 'home',
      label: <Link href="/">Главная</Link>,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Выйти',
      onClick: logout,
    },
  ];

  return (
    <AntHeader className="admin-header">
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          {title}
        </Typography.Title>
        <Dropdown menu={{ items: menuItems }} trigger={['click']}>
          <Space style={{ cursor: 'pointer' }}>
            <Avatar icon={<UserOutlined />} />
            <Typography.Text>{user?.username || user?.email || 'User'}</Typography.Text>
          </Space>
        </Dropdown>
      </Space>
    </AntHeader>
  );
}
