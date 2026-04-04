'use client';

import { Alert, Card, Input, Space, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { useUsers } from '@/lib/hooks/useUsers';

function formatDate(value: string | null | undefined) {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleString('ru-RU');
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const limit = 20;

  const usersQuery = useUsers({ page, limit, search: search || undefined });
  const rows = (usersQuery.data?.data || []).map((user) => ({
    key: user.id,
    email: user.email,
    username: user.username,
    status: user.status,
    lastLogin: formatDate(user.last_login_at),
  }));

  return (
    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
      <Typography.Title level={2}>Users</Typography.Title>
      {usersQuery.error ? <Alert type="error" message="Не удалось загрузить список пользователей" showIcon /> : null}
      <Card>
        <Input.Search
          placeholder="Поиск по email или username"
          allowClear
          onSearch={(value) => {
            setPage(1);
            setSearch(value.trim());
          }}
        />
      </Card>
      <Card>
        <Table
          loading={usersQuery.isLoading}
          pagination={{
            pageSize: limit,
            current: page,
            total: usersQuery.data?.pagination.total,
            onChange: (nextPage) => setPage(nextPage),
          }}
          dataSource={rows}
          columns={[
            { title: 'Email', dataIndex: 'email' },
            { title: 'Username', dataIndex: 'username' },
            {
              title: 'Status',
              dataIndex: 'status',
              render: (status: string) => <Tag color={status === 'active' ? 'green' : 'orange'}>{status}</Tag>,
            },
            { title: 'Last Login', dataIndex: 'lastLogin' },
          ]}
        />
      </Card>
    </Space>
  );
}
