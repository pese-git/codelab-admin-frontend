export type ApiError = {
  status: number;
  message: string;
  details?: unknown;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export type User = {
  id: string;
  email: string;
  username: string;
  status: 'active' | 'inactive' | 'suspended' | 'deleted';
  last_login_at: string | null;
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
