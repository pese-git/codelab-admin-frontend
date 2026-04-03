import type { AdminUser, DashboardSummary } from "@/lib/types";

export const mockDashboard: DashboardSummary = {
  overallStatus: "healthy",
  updatedAt: new Date().toISOString(),
  pendingApprovals: 4,
  activeSessions: 27,
  services: [
    { name: "auth-service", status: "healthy", latencyMs: 46 },
    { name: "core-service", status: "healthy", latencyMs: 64 },
    { name: "redis", status: "healthy", latencyMs: 6 },
    { name: "postgres", status: "healthy", latencyMs: 12 },
    { name: "qdrant", status: "degraded", latencyMs: 190 }
  ]
};

export const mockUsers: AdminUser[] = [
  {
    id: "u_1001",
    email: "alice@codelab.local",
    status: "active",
    createdAt: "2026-03-15T09:11:00Z",
    lastLoginAt: "2026-04-03T07:45:00Z"
  },
  {
    id: "u_1002",
    email: "bob@codelab.local",
    status: "blocked",
    createdAt: "2026-03-16T10:22:00Z",
    lastLoginAt: "2026-03-28T12:09:00Z"
  },
  {
    id: "u_1003",
    email: "support@codelab.local",
    status: "active",
    createdAt: "2026-03-20T13:03:00Z",
    lastLoginAt: null
  }
];
