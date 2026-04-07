// ============================================================================
// AUTH SERVICE TYPES
// ============================================================================

/**
 * Пользователь системы с полной информацией
 */
export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string | null;
  is_active: boolean;
  is_email_confirmed: boolean;
  roles: UserRole[];
  created_at: string;
  updated_at: string;
  // Поля для обратной совместимости с существующим UI
  status?: 'active' | 'inactive' | 'suspended' | 'deleted';
  last_login_at?: string | null;
}

/**
 * Роли пользователя в системе - соответствуют API
 */
export enum UserRole {
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  USER = 'user',
}

/**
 * Полная информация о роли из Auth Service API
 */
export interface Role {
  id: string;
  name: string;
  display_name: string;
  description: string;
  system_defined: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Активная сессия пользователя
 */
export interface Session {
  id: string;
  user_id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  last_activity: string;
  is_active: boolean;
}

/**
 * Запись в журнале аудита
 */
export interface AuditLogEntry {
  id: string;
  user_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  ip_address: string;
  user_agent: string;
  metadata: Record<string, any>;
  created_at: string;
}

// ============================================================================
// CORE SERVICE TYPES
// ============================================================================

/**
 * LLM провайдер (интеграция с внешним сервисом)
 */
export interface LLMProvider {
  id: string;
  user_id: string;
  provider_type: LLMProviderType;
  name: string;
  api_key_encrypted: string;
  base_url: string | null;
  is_active: boolean;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

/**
 * Тип LLM провайдера
 */
export enum LLMProviderType {
  OPENAI = 'openai',
  ANTHROPIC = 'anthropic',
  OPENROUTER = 'openrouter',
  AZURE_OPENAI = 'azure_openai',
  GOOGLE = 'google',
  COHERE = 'cohere',
  CUSTOM = 'custom',
}

/**
 * Проект пользователя
 */
export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  workspace_path: string;
  is_active: boolean;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

/**
 * Запрос на аутентификацию
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * Ответ при успешной аутентификации
 */
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

/**
 * Запрос на обновление токена
 */
export interface RefreshTokenRequest {
  refresh_token: string;
}

/**
 * Запрос на создание пользователя
 */
export interface CreateUserRequest {
  email: string;
  username: string;
  password: string;
  full_name?: string;
  roles?: UserRole[];
}

/**
 * Запрос на обновление пользователя
 */
export interface UpdateUserRequest {
  email?: string;
  full_name?: string;
  is_active?: boolean;
  roles?: UserRole[];
}

/**
 * Запрос на создание LLM провайдера
 */
export interface CreateLLMProviderRequest {
  provider_type: LLMProviderType;
  name: string;
  api_key: string;
  base_url?: string;
  metadata?: Record<string, any>;
}

/**
 * Запрос на обновление LLM провайдера
 */
export interface UpdateLLMProviderRequest {
  name?: string;
  api_key?: string;
  base_url?: string;
  is_active?: boolean;
  metadata?: Record<string, any>;
}

// ============================================================================
// PAGINATION & FILTERING
// ============================================================================

/**
 * Параметры пагинации
 */
export interface PaginationParams {
  page?: number;
  page_size?: number;
}

/**
 * Пагинированный ответ
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

/**
 * Параметры фильтрации и пагинации пользователей
 */
export interface UsersFilterParams extends PaginationParams {
  search?: string;
  role?: UserRole;
  is_active?: boolean;
}

/**
 * Параметры фильтрации и пагинации журнала аудита
 */
export interface AuditLogFilterParams extends PaginationParams {
  user_id?: string;
  action?: string;
  resource_type?: string;
  date_from?: string;
  date_to?: string;
}

// ============================================================================
// JWT CLAIMS
// ============================================================================

/**
 * Claims в JWT токене
 */
export interface JWTClaims {
  sub: string; // user_id
  email: string;
  username: string;
  roles: UserRole[];
  scopes: string[]; // permissions/scopes
  permissions: string[];
  exp: number;
  iat: number;
  iss: string; // issuer
  aud: string; // audience
}

// ============================================================================
// ERROR TYPES
// ============================================================================

/**
 * Ошибка от API
 */
export interface APIError {
  detail: string;
  status_code: number;
  error_code?: string;
}

/**
 * Ошибка аутентификации
 */
export class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}

/**
 * Ошибка авторизации
 */
export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

/**
 * Ошибка валидации
 */
export class ValidationError extends Error {
  constructor(message: string, public errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ValidationError';
  }
}
