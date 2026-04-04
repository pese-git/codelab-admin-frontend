'use client';

import { Alert, Card, Space, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { useAuditLog } from '@/lib/hooks/useAuditLog';

function formatDate(value: string) {
  return new Date(value).toLocaleString('ru-RU');
}

export default function AuditLogPage() {
  const [page, setPage] = useState(1);
  const limit = 50;
  const auditQuery = useAuditLog({ page, limit });

  const auditEvents = (auditQuery.data?.data || []).map((event) => ({
    key: event.id,
    timestamp: formatDate(event.created_at),
    actor: event.actor_email,
    action: event.action,
    status: event.status,
  }));

  return (
    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
      <Typography.Title level={2}>Audit Log</Typography.Title>
      {auditQuery.error ? <Alert type="error" message="Не удалось загрузить журнал событий" showIcon /> : null}
      <Card>
        <Table
          loading={auditQuery.isLoading}
          dataSource={auditEvents}
          pagination={{
            pageSize: limit,
            current: page,
            total: auditQuery.data?.pagination.total,
            onChange: (nextPage) => setPage(nextPage),
          }}
          columns={[
            { title: 'Timestamp', dataIndex: 'timestamp' },
            { title: 'Actor', dataIndex: 'actor' },
            { title: 'Action', dataIndex: 'action' },
            {
              title: 'Status',
              dataIndex: 'status',
              render: (status: string) => <Tag color={status === 'success' ? 'green' : 'red'}>{status}</Tag>,
            },
          ]}
        />
      </Card>
    </Space>
  );
}
