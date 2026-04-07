'use client';

import React from 'react';
import { Breadcrumb, Spin } from 'antd';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { UserForm, type UserFormData } from '@/components/forms/user-form';
import { useUser, useUpdateUser } from '@/lib/hooks/useUsers';

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const { data: user, isLoading } = useUser(userId);
  const updateUserMutation = useUpdateUser();

  const handleSubmit = async (data: UserFormData) => {
    try {
      await updateUserMutation.mutateAsync({
        userId,
        data: {
          email: data.email,
          full_name: data.full_name,
          roles: data.roles as any,
          is_active: data.is_active,
        },
      });
      router.push(`/admin/users/${userId}`);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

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
          { title: <Link href={`/admin/users/${userId}`}>{user.full_name || user.email}</Link> },
          { title: 'Edit' },
        ]}
        style={{ marginBottom: '24px' }}
      />

      <h1 style={{ marginBottom: '24px' }}>Edit User</h1>

      <Spin spinning={updateUserMutation.isPending}>
        <UserForm
          mode="edit"
          initialData={{
            email: user.email,
            username: user.username,
            full_name: user.full_name || undefined,
            roles: user.roles?.map(r => r) || [],
            is_active: user.is_active,
          }}
          loading={updateUserMutation.isPending}
          onSubmit={handleSubmit}
          onCancel={() => router.push(`/admin/users/${userId}`)}
        />
      </Spin>
    </div>
  );
}
