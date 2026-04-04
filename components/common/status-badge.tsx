import { Tag, TagProps } from 'antd';

interface StatusBadgeProps extends Omit<TagProps, 'color'> {
  status: 'active' | 'inactive' | 'pending' | 'error' | 'success' | 'warning';
  text?: string;
}

const STATUS_CONFIG = {
  active: { color: 'green', text: 'Активно' },
  inactive: { color: 'default', text: 'Неактивно' },
  pending: { color: 'blue', text: 'В ожидании' },
  error: { color: 'red', text: 'Ошибка' },
  success: { color: 'green', text: 'Успешно' },
  warning: { color: 'orange', text: 'Предупреждение' },
};

/**
 * Компонент для отображения статуса с помощью значка
 * @param status - статус для отображения
 * @param text - пользовательский текст (если не указан, используется стандартный)
 */
export function StatusBadge({ status, text, ...props }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  
  return (
    <Tag color={config.color} {...props}>
      {text || config.text}
    </Tag>
  );
}
