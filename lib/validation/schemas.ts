import { z } from 'zod';
import { UserRole, LLMProviderType } from '@/lib/api/types';

// ============================================================================
// AUTH SCHEMAS
// ============================================================================

/**
 * Схема валидации для формы входа
 */
export const loginSchema = z.object({
  username: z.string().min(3, 'Имя пользователя должно содержать минимум 3 символа'),
  password: z.string().min(8, 'Пароль должен содержать минимум 8 символов'),
});

/**
 * Схема валидации для создания пользователя
 */
export const createUserSchema = z.object({
  email: z.string().email('Некорректный адрес электронной почты'),
  username: z.string()
    .min(3, 'Имя пользователя должно содержать минимум 3 символа')
    .max(50, 'Имя пользователя может содержать максимум 50 символов')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Имя пользователя может содержать только буквы, цифры, подчеркивание и дефис'),
  password: z.string()
    .min(8, 'Пароль должен содержать минимум 8 символов')
    .regex(/[A-Z]/, 'Пароль должен содержать минимум одну заглавную букву')
    .regex(/[a-z]/, 'Пароль должен содержать минимум одну строчную букву')
    .regex(/[0-9]/, 'Пароль должен содержать минимум одну цифру'),
  full_name: z.string().optional(),
  roles: z.array(z.nativeEnum(UserRole)).optional(),
});

/**
 * Схема валидации для обновления пользователя
 */
export const updateUserSchema = z.object({
  email: z.string().email('Некорректный адрес электронной почты').optional(),
  full_name: z.string().optional(),
  is_active: z.boolean().optional(),
  roles: z.array(z.nativeEnum(UserRole)).optional(),
});

// ============================================================================
// LLM PROVIDER SCHEMAS
// ============================================================================

/**
 * Схема валидации для создания LLM провайдера
 */
export const createLLMProviderSchema = z.object({
  provider_type: z.nativeEnum(LLMProviderType),
  name: z.string()
    .min(1, 'Название обязательно')
    .max(100, 'Название может содержать максимум 100 символов'),
  api_key: z.string().min(1, 'API ключ обязателен'),
  base_url: z.string().url('Некорректный URL').optional().or(z.literal('')),
  metadata: z.record(z.string(), z.any()).optional(),
});

/**
 * Схема валидации для обновления LLM провайдера
 */
export const updateLLMProviderSchema = z.object({
  name: z.string()
    .min(1, 'Название обязательно')
    .max(100, 'Название может содержать максимум 100 символов')
    .optional(),
  api_key: z.string().min(1, 'API ключ обязателен').optional(),
  base_url: z.string().url('Некорректный URL').optional().or(z.literal('')),
  is_active: z.boolean().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

// ============================================================================
// TYPE INFERENCE
// ============================================================================

/**
 * Тип данных формы входа
 */
export type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Тип данных для создания пользователя
 */
export type CreateUserFormData = z.infer<typeof createUserSchema>;

/**
 * Тип данных для обновления пользователя
 */
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

/**
 * Тип данных для создания LLM провайдера
 */
export type CreateLLMProviderFormData = z.infer<typeof createLLMProviderSchema>;

/**
 * Тип данных для обновления LLM провайдера
 */
export type UpdateLLMProviderFormData = z.infer<typeof updateLLMProviderSchema>;
