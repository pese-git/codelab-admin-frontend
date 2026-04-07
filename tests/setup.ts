/**
 * Глобальная конфигурация для тестов
 */

// Переменные окружения по умолчанию для тестов
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000/api';

// Типы для тестирования
export type TestUserType = 'admin' | 'user' | 'moderator';

export const TEST_USERS = {
  admin: {
    id: '1',
    email: 'admin@test.com',
    role: 'admin',
  },
  user: {
    id: '2',
    email: 'user@test.com',
    role: 'user',
  },
  moderator: {
    id: '3',
    email: 'moderator@test.com',
    role: 'moderator',
  },
};

export const TEST_TIMEOUTS = {
  SHORT: 1000,
  MEDIUM: 3000,
  LONG: 5000,
};
