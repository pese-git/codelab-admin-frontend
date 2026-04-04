'use client';

import { Alert, Card, Space, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { useProviders } from '@/lib/hooks/useProviders';

export default function LlmProvidersPage() {
  const [page, setPage] = useState(1);
  const limit = 20;
  const providersQuery = useProviders({ page, limit });

  const providers = (providersQuery.data?.data || []).map((provider) => ({
    key: provider.id,
    name: provider.name,
    type: provider.type,
    status: provider.status,
    models: provider.models_count ?? '-',
  }));

  return (
    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
      <Typography.Title level={2}>LLM Providers</Typography.Title>
      {providersQuery.error ? <Alert type="error" message="Не удалось загрузить провайдеров" showIcon /> : null}
      <Card>
        <Table
          loading={providersQuery.isLoading}
          dataSource={providers}
          pagination={{
            pageSize: limit,
            current: page,
            total: providersQuery.data?.pagination.total,
            onChange: (nextPage) => setPage(nextPage),
          }}
          columns={[
            { title: 'Name', dataIndex: 'name' },
            { title: 'Type', dataIndex: 'type' },
            { title: 'Models', dataIndex: 'models' },
            {
              title: 'Status',
              dataIndex: 'status',
              render: (status: string) => <Tag color={status === 'active' ? 'green' : 'red'}>{status}</Tag>,
            },
          ]}
        />
      </Card>
    </Space>
  );
}
