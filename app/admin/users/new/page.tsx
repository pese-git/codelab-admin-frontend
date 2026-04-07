'use client';

import React from 'react';
import { Breadcrumb, Spin } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserForm, type UserFormData } from '@/components/forms/user-form';
import { useCreateUser } from '@/lib/hooks/useUsers';

export default function NewUserPage() {
  const router = useRouter();
  const createUserMutation = useCreateUser();

  const handleSubmit = async (data: UserFormData) => {
    try {
      await createUserMutation.mutateAsync({
        email: data.email,
        username: data.username,
        full_name: data.full_name,
        password: data.password || '',
        roles: data.roles as any,
      });
      router.push('/admin/users');
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <Breadcrumb
        items={[
          { title: <Link href="/admin">Admin</Link> },
          { title: <Link href="/admin/users">Users</Link> },
          { title: 'New User' },
        ]}
        style={{ marginBottom: '24px' }}
      />

      <h1 style={{ marginBottom: '24px' }}>Create New User</h1>

      <Spin spinning={createUserMutation.isPending}>
        <UserForm
          mode="create"
          loading={createUserMutation.isPending}
          onSubmit={handleSubmit}
          onCancel={() => router.push('/admin/users')}
        />
      </Spin>
    </div>
  );
}
