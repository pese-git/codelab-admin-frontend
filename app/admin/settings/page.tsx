'use client';

import { Button, Card, Form, InputNumber, Select, Space, Typography } from 'antd';

export default function SettingsPage() {
  return (
    <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
      <Typography.Title level={2}>Settings</Typography.Title>
      <Card>
        <Form layout="vertical" initialValues={{ requestsPerHour: 1000, logLevel: 'info' }}>
          <Form.Item label="Requests per hour" name="requestsPerHour">
            <InputNumber min={1} max={100000} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Log level" name="logLevel">
            <Select
              options={[
                { value: 'debug', label: 'debug' },
                { value: 'info', label: 'info' },
                { value: 'warning', label: 'warning' },
                { value: 'error', label: 'error' },
              ]}
            />
          </Form.Item>
          <Button type="primary">Save</Button>
        </Form>
      </Card>
    </Space>
  );
}
