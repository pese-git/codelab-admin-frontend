'use client';

import React, { useState, useMemo } from 'react';
import { Button, Breadcrumb, Spin } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UsersTable } from '@/components/tables/users-table';
import {
  ConfirmDialog,
  UserDetailsDialog,
  ResetPasswordDialog,
} from '@/components/dialogs';
import {
  useUsers,
  useDeleteUser,
  useResetPassword,
  useBlockUser,
  useUnblockUser,
} from '@/lib/hooks/useUsers';
import { User } from '@/lib/api/types';

export default function UsersPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  // Dialogs state
  const [detailsUser, setDetailsUser] = useState<User | undefined>();
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | undefined>();
  const [actionType, setActionType] = useState<'delete' | 'block' | 'unblock'>();

  // Hooks
  const { data, isLoading } = useUsers({
    page,
    limit: pageSize,
    search,
    role: selectedRoles.length > 0 ? selectedRoles[0] : undefined,
    is_active: selectedStatuses.length === 1 ? selectedStatuses[0] === 'active' : undefined,
  });

  const deleteUserMutation = useDeleteUser();
  const resetPasswordMutation = useResetPassword();
  const blockUserMutation = useBlockUser();
  const unblockUserMutation = useUnblockUser();

  const users = useMemo(() => data?.data || [], [data]);
  const pagination = useMemo(
    () =>
      data?.pagination
        ? {
            current: data.pagination.page,
            pageSize: data.pagination.limit,
            total: data.pagination.total,
          }
        : undefined,
    [data?.pagination],
  );

  const handleViewDetails = (user: User) => {
    setDetailsUser(user);
    setShowDetailsDialog(true);
  };

  const handleEdit = (user: User) => {
    router.push(`/admin/users/${user.id}/edit`);
  };

  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setActionType('delete');
    setShowConfirmDialog(true);
  };

  const handleBlock = (user: User) => {
    setSelectedUser(user);
    if (user.is_active) {
      setActionType('block');
    } else {
      setActionType('unblock');
    }
    setShowConfirmDialog(true);
  };

  const handleResetPassword = (user: User) => {
    setSelectedUser(user);
    setShowResetPasswordDialog(true);
  };

  const confirmAction = async () => {
    if (!selectedUser) return;

    try {
      if (actionType === 'delete') {
        await deleteUserMutation.mutateAsync(selectedUser.id);
      } else if (actionType === 'block') {
        await blockUserMutation.mutateAsync(selectedUser.id);
      } else if (actionType === 'unblock') {
        await unblockUserMutation.mutateAsync(selectedUser.id);
      }
      setShowConfirmDialog(false);
      setSelectedUser(undefined);
    } catch (error) {
      console.error('Error during action:', error);
    }
  };

  const handleResetPasswordConfirm = async (data: any) => {
    if (!selectedUser) return;

    try {
      await resetPasswordMutation.mutateAsync({
        userId: selectedUser.id,
        password: data.password,
        sendEmail: data.send_email,
      });
      setShowResetPasswordDialog(false);
      setSelectedUser(undefined);
    } catch (error) {
      console.error('Error resetting password:', error);
    }
  };

  const getConfirmMessage = () => {
    if (!selectedUser) return '';
    if (actionType === 'delete') {
      return `Вы уверены, что хотите удалить пользователя "${selectedUser.full_name || selectedUser.email}"? Это действие нельзя отменить.`;
    }
    if (actionType === 'block') {
      return `Вы уверены, что хотите заблокировать пользователя "${selectedUser.full_name || selectedUser.email}"?`;
    }
    if (actionType === 'unblock') {
      return `Вы уверены, что хотите разблокировать пользователя "${selectedUser.full_name || selectedUser.email}"?`;
    }
    return '';
  };

  return (
    <div style={{ padding: '24px' }}>
      <Breadcrumb
        items={[
          { title: <Link href="/admin">Admin</Link> },
          { title: 'Users' },
        ]}
        style={{ marginBottom: '24px' }}
      />

      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Users Management</h1>
        <Button type="primary" icon={<PlusOutlined />}>
          <Link href="/admin/users/new">Create User</Link>
        </Button>
      </div>

      <Spin spinning={isLoading}>
        <UsersTable
          data={users}
          loading={isLoading}
          pagination={pagination}
          onPaginationChange={(current, pageSize) => {
            setPage(current);
            setPageSize(pageSize);
          }}
          onView={handleViewDetails}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onBlock={handleBlock}
          onResetPassword={handleResetPassword}
          onSearch={setSearch}
          onFilterRoles={setSelectedRoles}
          onFilterStatus={setSelectedStatuses}
        />
      </Spin>

      <UserDetailsDialog
        visible={showDetailsDialog}
        user={detailsUser}
        loading={isLoading}
        onClose={() => {
          setShowDetailsDialog(false);
          setDetailsUser(undefined);
        }}
        onEdit={handleEdit}
      />

      <ConfirmDialog
        visible={showConfirmDialog}
        title={
          actionType === 'delete'
            ? 'Delete User'
            : actionType === 'block'
              ? 'Block User'
              : 'Unblock User'
        }
        message={getConfirmMessage()}
        okText={actionType === 'delete' ? 'Delete' : 'Confirm'}
        isDangerous={actionType === 'delete' || actionType === 'block'}
        loading={
          deleteUserMutation.isPending ||
          blockUserMutation.isPending ||
          unblockUserMutation.isPending
        }
        onConfirm={confirmAction}
        onCancel={() => {
          setShowConfirmDialog(false);
          setSelectedUser(undefined);
        }}
      />

      <ResetPasswordDialog
        visible={showResetPasswordDialog}
        userName={selectedUser?.full_name || selectedUser?.email}
        loading={resetPasswordMutation.isPending}
        onConfirm={handleResetPasswordConfirm}
        onCancel={() => {
          setShowResetPasswordDialog(false);
          setSelectedUser(undefined);
        }}
      />
    </div>
  );
}
