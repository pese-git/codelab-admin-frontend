'use client';

import { Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const { Sider } = Layout;

const items: MenuProps['items'] = [
  { key: '/admin/dashboard', label: <Link href="/admin/dashboard">Dashboard</Link> },
  { key: '/admin/users', label: <Link href="/admin/users">Users</Link> },
  { key: '/admin/llm-providers', label: <Link href="/admin/llm-providers">LLM Providers</Link> },
  { key: '/admin/audit-log', label: <Link href="/admin/audit-log">Audit Log</Link> },
  { key: '/admin/settings', label: <Link href="/admin/settings">Settings</Link> },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <Sider width={260} breakpoint="lg" collapsedWidth="0" className="admin-sidebar">
      <div className="admin-logo">CodeLab Admin</div>
      <Menu mode="inline" selectedKeys={[pathname]} items={items} style={{ height: '100%', borderRight: 0 }} />
    </Sider>
  );
}
