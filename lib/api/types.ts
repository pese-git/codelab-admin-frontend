// Re-export from types/index.ts for backward compatibility
export type {
  User,
  Session,
  AuditLogEntry,
  LLMProvider,
  Project,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  CreateUserRequest,
  UpdateUserRequest,
  CreateLLMProviderRequest,
  UpdateLLMProviderRequest,
  PaginationParams,
  PaginatedResponse,
  UsersFilterParams,
  AuditLogFilterParams,
  JWTClaims,
  APIError,
  Role,
} from './types/index';

export {
  UserRole,
  LLMProviderType,
  AuthenticationError,
  AuthorizationError,
  ValidationError,
} from './types/index';

// Legacy type aliases for backward compatibility
export type ApiError = {
  status: number;
  message: string;
  details?: unknown;
};

export type Provider = {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'custom';
  status: 'active' | 'inactive' | 'testing';
  models_count?: number;
  cost_per_day?: number;
  last_tested_at?: string | null;
};

export type AuditEvent = {
  id: string;
  action: string;
  actor_email: string;
  created_at: string;
  status: 'success' | 'failure';
};
