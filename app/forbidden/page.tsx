import { Result, Button } from 'antd';
import Link from 'next/link';

export default function ForbiddenPage() {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh' 
    }}>
      <Result
        status="403"
        title="403"
        subTitle="У вас нет прав доступа к этой странице."
        extra={
          <Link href="/login">
            <Button type="primary">Вернуться к входу</Button>
          </Link>
        }
      />
    </div>
  );
}
