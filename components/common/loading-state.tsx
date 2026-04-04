import { Spin, SpinProps } from 'antd';

interface LoadingStateProps extends SpinProps {
  fullscreen?: boolean;
}

/**
 * Компонент для отображения состояния загрузки
 * @param fullscreen - если true, займет весь экран
 */
export function LoadingState({ fullscreen = false, ...props }: LoadingStateProps) {
  if (fullscreen) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" {...props} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      <Spin {...props} />
    </div>
  );
}
