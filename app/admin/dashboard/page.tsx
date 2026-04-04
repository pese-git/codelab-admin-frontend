'use client';

import { Card, Col, Row, Statistic, Typography } from 'antd';

const metrics = [
  { title: 'Active Users', value: 1240 },
  { title: 'Daily Requests', value: 87342 },
  { title: 'Providers Online', value: 5 },
  { title: 'Daily Cost, USD', value: 328.4, precision: 2 },
];

export default function DashboardPage() {
  return (
    <div>
      <Typography.Title level={2}>System Overview</Typography.Title>
      <Row gutter={[16, 16]}>
        {metrics.map((metric) => (
          <Col xs={24} sm={12} xl={6} key={metric.title}>
            <Card>
              <Statistic title={metric.title} value={metric.value} precision={metric.precision} />
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
