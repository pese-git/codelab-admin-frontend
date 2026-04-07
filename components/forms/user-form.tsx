'use client';

import React from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Space,
  Card,
  Divider,
  message,
  Spin,
} from 'antd';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRoles, transformRolesToSelectOptions } from '@/lib/hooks';
import './user-form.css';

const userFormSchema = z
  .object({
    email: z.string().email('Некорректный адрес электронной почты'),
    username: z
      .string()
      .min(3, 'Имя пользователя должно содержать минимум 3 символа')
      .max(50, 'Имя пользователя может содержать максимум 50 символов'),
    full_name: z.string().optional(),
    password: z
      .string()
      .optional()
      .refine(
        (val) => !val || val.length >= 8,
        'Пароль должен содержать минимум 8 символов',
      ),
    confirm_password: z.string().optional(),
    roles: z.array(z.string()).optional(),
    is_active: z.boolean().optional().default(true),
  })
  .refine(
    (data) => {
      if (!data.password) return true;
      return data.password === data.confirm_password;
    },
    {
      message: 'Пароли не совпадают',
      path: ['confirm_password'],
    },
  );

export type UserFormData = z.infer<typeof userFormSchema>;

export interface UserFormProps {
  mode?: 'create' | 'edit';
  initialData?: Partial<UserFormData>;
  loading?: boolean;
  onSubmit: (data: UserFormData) => Promise<void>;
  onCancel?: () => void;
}

export function UserForm({
  mode = 'create',
  initialData,
  loading = false,
  onSubmit,
  onCancel,
}: UserFormProps) {
  // Загружаем доступные роли из API
  const { data: roles, isLoading: rolesLoading, error: rolesError } = useRoles();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      is_active: true,
      ...initialData,
    },
  });

  // Преобразуем роли в опции для Select
  const rolesOptions = roles ? transformRolesToSelectOptions(roles) : [];

  const onSubmitHandler = async (data: UserFormData) => {
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Ошибка при сохранении',
      );
    }
  };

  // Показываем ошибку загрузки ролей
  if (rolesError) {
    return (
      <Card className="user-form-card">
        <div style={{ color: 'red', padding: '20px' }}>
          Ошибка при загрузке ролей: {rolesError instanceof Error ? rolesError.message : 'Unknown error'}
        </div>
      </Card>
    );
  }

  return (
    <Card className="user-form-card">
      <Spin spinning={rolesLoading} tip="Загрузка ролей...">
        <Form layout="vertical" onFinish={handleSubmit(onSubmitHandler)}>
          <div className="form-section">
            <h3 className="form-section-title">Basic Information</h3>
            <Divider />

            <Form.Item
              label="Email"
              required
              validateStatus={errors.email ? 'error' : ''}
              help={errors.email?.message}
            >
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    type="email"
                    placeholder="user@example.com"
                    {...field}
                    disabled={mode === 'edit'}
                  />
                )}
              />
            </Form.Item>

            <Form.Item
              label="Username"
              required
              validateStatus={errors.username ? 'error' : ''}
              help={errors.username?.message}
            >
              <Controller
                name="username"
                control={control}
                render={({ field }) => (
                  <Input placeholder="john_doe" {...field} />
                )}
              />
            </Form.Item>

            <Form.Item
              label="Full Name"
              validateStatus={errors.full_name ? 'error' : ''}
              help={errors.full_name?.message}
            >
              <Controller
                name="full_name"
                control={control}
                render={({ field }) => (
                  <Input placeholder="John Doe" {...field} />
                )}
              />
            </Form.Item>
          </div>

          {mode === 'create' && (
            <div className="form-section">
              <h3 className="form-section-title">Security</h3>
              <Divider />

              <Form.Item
                label="Password"
                required
                validateStatus={errors.password ? 'error' : ''}
                help={errors.password?.message}
              >
                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <Input.Password
                      placeholder="••••••••"
                      {...field}
                      value={field.value || ''}
                    />
                  )}
                />
              </Form.Item>

              <Form.Item
                label="Confirm Password"
                required
                validateStatus={errors.confirm_password ? 'error' : ''}
                help={errors.confirm_password?.message}
              >
                <Controller
                  name="confirm_password"
                  control={control}
                  render={({ field }) => (
                    <Input.Password
                      placeholder="••••••••"
                      {...field}
                      value={field.value || ''}
                    />
                  )}
                />
              </Form.Item>
            </div>
          )}

          <div className="form-section">
            <h3 className="form-section-title">Roles & Permissions</h3>
            <Divider />

            <Form.Item
              label="Roles"
              validateStatus={errors.roles ? 'error' : ''}
              help={errors.roles?.message}
            >
              <Controller
                name="roles"
                control={control}
                render={({ field }) => (
                  <Select
                    mode="multiple"
                    placeholder="Select roles"
                    {...field}
                    options={rolesOptions}
                  />
                )}
              />
            </Form.Item>

            <Form.Item label="Status">
              <Controller
                name="is_active"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    options={[
                      { label: 'Active', value: true },
                      { label: 'Inactive', value: false },
                    ]}
                  />
                )}
              />
            </Form.Item>
          </div>

          <Form.Item style={{ marginTop: '24px' }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading || rolesLoading}>
                {mode === 'create' ? 'Create User' : 'Update User'}
              </Button>
              {onCancel && (
                <Button onClick={onCancel} disabled={loading || rolesLoading}>
                  Cancel
                </Button>
              )}
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
}
