import { Empty, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

/**
 * Компонент для отображения пустого состояния
 * @param title - заголовок пустого состояния
 * @param description - описание
 * @param actionText - текст кнопки действия
 * @param onAction - обработчик клика на кнопку
 * @param icon - пользовательский значок
 */
export function EmptyState({
  title = 'Нет данных',
  description,
  actionText,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <Empty
      image={icon || Empty.PRESENTED_IMAGE_SIMPLE}
      description={
        <div>
          <div className="text-base font-medium">{title}</div>
          {description && <div className="text-sm text-gray-500 mt-1">{description}</div>}
        </div>
      }
    >
      {actionText && onAction && (
        <Button type="primary" icon={<PlusOutlined />} onClick={onAction}>
          {actionText}
        </Button>
      )}
    </Empty>
  );
}
