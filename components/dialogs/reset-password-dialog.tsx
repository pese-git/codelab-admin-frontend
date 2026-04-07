'use client';

import React from 'react';
import {
  Modal,
  Form,
  Input,
  Checkbox,
  Button,
  message,
} from 'antd';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Пароль должен содержать минимум 8 символов')
      .regex(/[A-Z]/, 'Пароль должен содержать минимум одну заглавную букву')
      .regex(/[a-z]/, 'Пароль должен содержать минимум одну строчную букву')
      .regex(/[0-9]/, 'Пароль должен содержать минимум одну цифру'),
    confirm_password: z.string(),
    send_email: z.boolean().optional(),
  })
  .refine(
    (data) => data.password === data.confirm_password,
    {
      message: 'Пароли не совпадают',
      path: ['confirm_password'],
    },
  );

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export interface ResetPasswordDialogProps {
  visible: boolean;
  userName?: string;
  loading?: boolean;
  onConfirm: (data: ResetPasswordFormData) => Promise<void>;
  onCancel: () => void;
}

export function ResetPasswordDialog({
  visible,
  userName,
  loading = false,
  onConfirm,
  onCancel,
}: ResetPasswordDialogProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      send_email: true,
    },
  });

  const onSubmitHandler = async (data: ResetPasswordFormData) => {
    try {
      await onConfirm(data);
      reset();
      onCancel();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Ошибка при сбросе пароля',
      );
    }
  };

  return (
    <Modal
      title={`Reset Password${userName ? ` for ${userName}` : ''}`}
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>,
        <Button
          key="reset"
          type="primary"
          loading={loading}
          onClick={handleSubmit(onSubmitHandler)}
        >
          Reset Password
        </Button>,
      ]}
    >
      <Form layout="vertical" style={{ marginTop: 16 }}>
        <Form.Item
          label="New Password"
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

        <Form.Item>
          <Controller
            name="send_email"
            control={control}
            render={({ field }) => (
              <Checkbox {...field} checked={field.value}>
                Send password reset email to user
              </Checkbox>
            )}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
