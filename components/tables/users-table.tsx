'use client';

import React, { useState } from 'react';
import {
  Table,
  Button,
  Space,
  Dropdown,
  Avatar,
  Tag,
  Input,
  Select,
} from 'antd';
import type { ColumnsType, TableProps } from 'antd/es/table';
import {
  DeleteOutlined,
  EditOutlined,
  LockOutlined,
  UnlockOutlined,
  KeyOutlined,
  EyeOutlined,
  MoreOutlined,
} from '@ant-design/icons';
import { User } from '@/lib/api/types';
import './data-table.css';

export interface UsersTableProps {
  data: User[];
  loading?: boolean;
  pagination?: {
    current: number;
    pageSize: number;
    total: number;
  };
  onPaginationChange?: (page: number, pageSize: number) => void;
  onSortChange?: (field: string, order: 'ascend' | 'descend' | null) => void;
  onView?: (user: User) => void;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
  onBlock?: (user: User) => void;
  onResetPassword?: (user: User) => void;
  onSearch?: (searchTerm: string) => void;
  onFilterRoles?: (roles: string[]) => void;
  onFilterStatus?: (statuses: string[]) => void;
}

const roleColors: Record<string, string> = {
  system_admin: 'red',
  user_manager: 'blue',
  llm_manager: 'purple',
  audit_viewer: 'cyan',
  finance_viewer: 'green',
};

const statusColors: Record<string, string> = {
  active: 'green',
  inactive: 'default',
  suspended: 'red',
  deleted: 'volcano',
};

export function UsersTable({
  data,
  loading = false,
  pagination,
  onPaginationChange,
  onView,
  onEdit,
  onDelete,
  onBlock,
  onResetPassword,
  onSearch,
  onFilterRoles,
  onFilterStatus,
}: UsersTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    onSearch?.(value);
  };

  const handleRoleFilter = (values: string[]) => {
    setSelectedRoles(values);
    onFilterRoles?.(values);
  };

  const handleStatusFilter = (values: string[]) => {
    setSelectedStatuses(values);
    onFilterStatus?.(values);
  };

  const columns: ColumnsType<User> = [
    {
      title: 'User',
      key: 'user',
      width: 200,
      render: (_, record) => (
        <Space size="middle">
          <Avatar size="large">
            {record.username[0].toUpperCase()}
          </Avatar>
          <div>
            <div className="font-semibold">{record.full_name || record.username}</div>
            <div className="text-xs text-gray-500">{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Roles',
      dataIndex: 'roles',
      key: 'roles',
      width: 150,
      render: (roles: string[]) => (
        <Space wrap>
          {roles?.map((role) => (
            <Tag key={role} color={roleColors[role]}>
              {role.replace(/_/g, ' ')}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={statusColors[status] || 'default'}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Tag>
      ),
    },
    {
      title: 'Email Confirmed',
      dataIndex: 'is_email_confirmed',
      key: 'is_email_confirmed',
      width: 130,
      render: (confirmed: boolean) => (
        <Tag color={confirmed ? 'green' : 'default'}>
          {confirmed ? 'Yes' : 'No'}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 150,
      render: (date: string) => new Date(date).toLocaleDateString('en-US'),
      sorter: true,
    },
    {
      title: 'Last Login',
      dataIndex: 'last_login_at',
      key: 'last_login_at',
      width: 150,
      render: (date: string | null) =>
        date ? new Date(date).toLocaleDateString('en-US') : 'Never',
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => {
        const isActive = record.is_active;
        const menuItems = [
          {
            key: 'view',
            label: 'View Details',
            icon: <EyeOutlined />,
            onClick: () => onView?.(record),
          } as const,
          {
            key: 'edit',
            label: 'Edit',
            icon: <EditOutlined />,
            onClick: () => onEdit?.(record),
          } as const,
          {
            key: 'reset-password',
            label: 'Reset Password',
            icon: <KeyOutlined />,
            onClick: () => onResetPassword?.(record),
          } as const,
          {
            type: 'divider',
          } as const,
          {
            key: 'block',
            label: isActive ? 'Block User' : 'Unblock User',
            icon: isActive ? <LockOutlined /> : <UnlockOutlined />,
            onClick: () => onBlock?.(record),
            danger: isActive,
          } as const,
          {
            key: 'delete',
            label: 'Delete',
            icon: <DeleteOutlined />,
            onClick: () => onDelete?.(record),
            danger: true,
          } as const,
        ];

        return (
          <Dropdown
            menu={{ items: menuItems as any }}
            trigger={['click']}
            placement="bottomRight"
          >
            <Button type="text" size="small" icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  const tableProps: TableProps<User> = {
    columns,
    dataSource: data,
    loading,
    rowKey: 'id',
    pagination: pagination && {
      current: pagination.current,
      pageSize: pagination.pageSize,
      total: pagination.total,
      pageSizeOptions: ['10', '25', '50'],
      showSizeChanger: true,
      showQuickJumper: true,
    },
    onChange: (pagination: any) => {
      if (pagination && typeof pagination.current === 'number' && typeof pagination.pageSize === 'number') {
        onPaginationChange?.(pagination.current, pagination.pageSize);
      }
    },
    scroll: { x: 1200 },
  };

  return (
    <div className="users-table-wrapper">
      <div className="users-table-filters" style={{ marginBottom: '16px' }}>
        <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ width: '250px' }}
            allowClear
          />
          <Space wrap>
            <Select
              mode="multiple"
              placeholder="Filter by roles"
              value={selectedRoles}
              onChange={handleRoleFilter}
              style={{ width: '200px' }}
              options={[
                { label: 'System Admin', value: 'system_admin' },
                { label: 'User Manager', value: 'user_manager' },
                { label: 'LLM Manager', value: 'llm_manager' },
                { label: 'Audit Viewer', value: 'audit_viewer' },
                { label: 'Finance Viewer', value: 'finance_viewer' },
              ]}
              allowClear
            />
            <Select
              mode="multiple"
              placeholder="Filter by status"
              value={selectedStatuses}
              onChange={handleStatusFilter}
              style={{ width: '180px' }}
              options={[
                { label: 'Active', value: 'active' },
                { label: 'Inactive', value: 'inactive' },
                { label: 'Suspended', value: 'suspended' },
                { label: 'Deleted', value: 'deleted' },
              ]}
              allowClear
            />
          </Space>
        </Space>
      </div>

      <Table<User> {...tableProps} />
    </div>
  );
}
