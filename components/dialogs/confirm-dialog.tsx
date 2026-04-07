'use client';

import React from 'react';
import { Modal, Button, Space } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  okText?: string;
  cancelText?: string;
  okButtonType?: 'primary' | 'default' | 'dashed' | 'text' | 'link';
  loading?: boolean;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
  isDangerous?: boolean;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  okText = 'Confirm',
  cancelText = 'Cancel',
  okButtonType = 'primary',
  loading = false,
  onConfirm,
  onCancel,
  isDangerous = false,
}: ConfirmDialogProps) {
  const handleConfirm = async () => {
    try {
      await onConfirm();
      onCancel();
    } catch (error) {
      console.error('Error in confirm dialog:', error);
    }
  };

  return (
    <Modal
      title={
        <Space>
          {isDangerous && <ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
          {title}
        </Space>
      }
      open={visible}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={loading}>
          {cancelText}
        </Button>,
        <Button
          key="confirm"
          type={isDangerous ? 'primary' : okButtonType}
          danger={isDangerous}
          loading={loading}
          onClick={handleConfirm}
        >
          {okText}
        </Button>,
      ]}
    >
      <p>{message}</p>
    </Modal>
  );
}
