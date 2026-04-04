'use client';

import { Layout } from 'antd';
import { PropsWithChildren } from 'react';
import { Header } from './header';
import { Sidebar } from './sidebar';

const { Content } = Layout;

export function AdminShell({ children }: PropsWithChildren) {
  return (
    <Layout className="admin-root">
      <Sidebar />
      <Layout>
        <Header />
        <Content className="admin-content">{children}</Content>
      </Layout>
    </Layout>
  );
}
