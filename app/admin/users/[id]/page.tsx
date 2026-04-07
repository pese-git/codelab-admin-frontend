'use client';

import React from 'react';
import { Breadcrumb, Spin, Button, Dropdown } from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  KeyOutlined,
  LockOutlined,
  UnlockOutlined,
  MoreOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { UserDetailsDialog, ConfirmDialog, ResetPasswordDialog } from '@/components/dialogs';
import {
  useUser,
  useDeleteUser,
  useResetPassword,
  useBlockUser,
  useUnblockUser,
} from '@/lib/hooks/useUsers';

export default function UserDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [showConfirmDialog, setShowConfirmDialog] = React.useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = React.useState(false);
  const [actionType, setActionType] = React.useState<'delete' | 'block' | 'unblock'>();

  const { data: user, isLoading } = useUser(userId);
  const deleteUserMutation = useDeleteUser();
  const resetPasswordMutation = useResetPassword();
  const blockUserMutation = useBlockUser();
  const unblockUserMutation = useUnblockUser();

  const handleDelete = () => {
    setActionType('delete');
    setShowConfirmDialog(true);
  };

  const handleBlock = () => {
    if (user?.is_active) {
      setActionType('block');
    } else {
      setActionType('unblock');
    }
    setShowConfirmDialog(true);
  };

  const handleResetPassword = () => {
    setShowResetPasswordDialog(true);
  };

  const confirmAction = async () => {
    if (!user) return;

    try {
      if (actionType === 'delete') {
        await deleteUserMutation.mutateAsync(user.id);
        router.push('/admin/users');
      } else if (actionType === 'block') {
        await blockUserMutation.mutateAsync(user.id);
      } else if (actionType === 'unblock') {
        await unblockUserMutation.mutateAsync(user.id);
      }
      setShowConfirmDialog(false);
    } catch (error) {
      console.error('Error during action:', error);
    }
  };

  const handleResetPasswordConfirm = async (data: any) => {
    if (!user) return;

    try {
      await resetPasswordMutation.mutateAsync({
        userId: user.id,
        password: data.password,
        sendEmail: data.send_email,
      });
      setShowResetPasswordDialog(false);
    } catch (error) {
      console.error('Error resetting password:', error);
    }
  };

  const getConfirmMessage = () => {
    if (!user) return '';
    if (actionType === 'delete') {
      return `Вы уверены, что хотите удалить пользователя "${user.full_name || user.email}"? Это действие нельзя отменить.`;
    }
    if (actionType === 'block') {
      return `Вы уверены, что хотите заблокировать пользователя "${user.full_name || user.email}"?`;
    }
    if (actionType === 'unblock') {
      return `Вы уверены, что хотите разблокировать пользователя "${user.full_name || user.email}"?`;
    }
    return '';
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined />,
      onClick: () => router.push(`/admin/users/${user?.id}/edit`),
    } as const,
    {
      key: 'reset-password',
      label: 'Reset Password',
      icon: <KeyOutlined />,
      onClick: handleResetPassword,
    } as const,
    {
      type: 'divider',
    } as const,
    {
      key: 'block',
      label: user?.is_active ? 'Block User' : 'Unblock User',
      icon: user?.is_active ? <LockOutlined /> : <UnlockOutlined />,
      onClick: handleBlock,
      danger: user?.is_active,
    } as const,
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined />,
      onClick: handleDelete,
      danger: true,
    } as const,
  ];

  if (isLoading) {
    return (
      <div style={{ padding: '24px' }}>
        <Spin />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '24px' }}>
        <p>User not found</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      <Breadcrumb
        items={[
          { title: <Link href="/admin">Admin</Link> },
          { title: <Link href="/admin/users">Users</Link> },
          { title: user.full_name || user.email },
        ]}
        style={{ marginBottom: '24px' }}
      />

      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>{user.full_name || user.email}</h1>
        <Dropdown menu={{ items: menuItems as any }} trigger={['click']}>
          <Button icon={<MoreOutlined />}>Actions</Button>
        </Dropdown>
      </div>

      <UserDetailsDialog
        visible={true}
        user={user}
        loading={isLoading}
        onClose={() => router.push('/admin/users')}
        onEdit={() => router.push(`/admin/users/${user.id}/edit`)}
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
        onCancel={() => setShowConfirmDialog(false)}
      />

      <ResetPasswordDialog
        visible={showResetPasswordDialog}
        userName={user.full_name || user.email}
        loading={resetPasswordMutation.isPending}
        onConfirm={handleResetPasswordConfirm}
        onCancel={() => setShowResetPasswordDialog(false)}
      />
    </div>
  );
}
