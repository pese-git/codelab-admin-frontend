'use client';

import React from 'react';
import {
  Modal,
  Tabs,
  Descriptions,
  Tag,
  Space,
  Button,
  Timeline,
  Table,
} from 'antd';
import type { TabsProps } from 'antd';
import { User } from '@/lib/api/types';
import dayjs from 'dayjs';

export interface UserDetailsDialogProps {
  visible: boolean;
  user?: User;
  loading?: boolean;
  onClose: () => void;
  onEdit?: (user: User) => void;
}

const statusColors: Record<string, string> = {
  active: 'green',
  inactive: 'default',
  suspended: 'red',
  deleted: 'volcano',
};

export function UserDetailsDialog({
  visible,
  user,
  loading = false,
  onClose,
  onEdit,
}: UserDetailsDialogProps) {
  if (!user) return null;

  const items: TabsProps['items'] = [
    {
      key: 'overview',
      label: 'Overview',
      children: (
        <Descriptions bordered size="small" column={1}>
          <Descriptions.Item label="ID">{user.id}</Descriptions.Item>
          <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
          <Descriptions.Item label="Username">{user.username}</Descriptions.Item>
          <Descriptions.Item label="Full Name">
            {user.full_name || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Roles">
            <Space wrap>
              {user.roles?.map((role) => (
                <Tag key={role} color="blue">
                  {role.replace(/_/g, ' ')}
                </Tag>
              ))}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusColors[user.status || 'active']}>
              {user.status || 'active'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Email Confirmed">
            <Tag color={user.is_email_confirmed ? 'green' : 'default'}>
              {user.is_email_confirmed ? 'Yes' : 'No'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Active">
            <Tag color={user.is_active ? 'green' : 'red'}>
              {user.is_active ? 'Yes' : 'No'}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Created At">
            {dayjs(user.created_at).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          <Descriptions.Item label="Updated At">
            {dayjs(user.updated_at).format('YYYY-MM-DD HH:mm:ss')}
          </Descriptions.Item>
          {user.last_login_at && (
            <Descriptions.Item label="Last Login">
              {dayjs(user.last_login_at).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
          )}
        </Descriptions>
      ),
    },
    {
      key: 'activity',
      label: 'Activity',
      children: (
        <Timeline
          items={[
            {
              children: 'User created the account',
              color: 'green',
            },
            {
              children: 'User logged in',
              color: 'blue',
            },
            {
              children: 'User updated profile',
              color: 'green',
            },
            {
              children: 'User reset password',
              color: 'orange',
            },
          ]}
        />
      ),
    },
    {
      key: 'sessions',
      label: 'Sessions',
      children: (
        <Table
          dataSource={[
            {
              key: '1',
              ip: '192.168.1.1',
              userAgent:
                'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
              createdAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm'),
              lastActivity: dayjs().format('YYYY-MM-DD HH:mm'),
              status: 'active',
            },
          ]}
          columns={[
            {
              title: 'IP Address',
              dataIndex: 'ip',
              key: 'ip',
            },
            {
              title: 'User Agent',
              dataIndex: 'userAgent',
              key: 'userAgent',
              ellipsis: true,
            },
            {
              title: 'Created',
              dataIndex: 'createdAt',
              key: 'createdAt',
            },
            {
              title: 'Last Activity',
              dataIndex: 'lastActivity',
              key: 'lastActivity',
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status) => <Tag color={status === 'active' ? 'green' : 'default'}>{status}</Tag>,
            },
          ]}
          pagination={false}
          size="small"
        />
      ),
    },
  ];

  return (
    <Modal
      title="User Details"
      open={visible}
      onCancel={onClose}
      width={700}
      loading={loading}
      footer={[
        <Button key="close" onClick={onClose}>
          Close
        </Button>,
        onEdit && (
          <Button
            key="edit"
            type="primary"
            onClick={() => {
              onEdit(user);
              onClose();
            }}
          >
            Edit User
          </Button>
        ),
      ]}
    >
      <Tabs items={items} />
    </Modal>
  );
}
