export type ServiceStatus = "healthy" | "degraded" | "down";

export interface ServiceHealth {
  name: string;
  status: ServiceStatus;
  latencyMs: number;
}

export interface DashboardSummary {
  overallStatus: ServiceStatus;
  updatedAt: string;
  services: ServiceHealth[];
  pendingApprovals: number;
  activeSessions: number;
}

export interface AdminUser {
  id: string;
  email: string;
  status: "active" | "blocked";
  createdAt: string;
  lastLoginAt: string | null;
}
