import { z } from "zod";

import { mockDashboard, mockUsers } from "@/lib/mock-data";
import type { AdminUser, DashboardSummary } from "@/lib/types";

const BASE_URL = process.env.NEXT_PUBLIC_ADMIN_API_URL || "http://localhost:8000/api/v1";
const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";

const dashboardSchema = z.object({
  overallStatus: z.enum(["healthy", "degraded", "down"]),
  updatedAt: z.string(),
  pendingApprovals: z.number(),
  activeSessions: z.number(),
  services: z.array(
    z.object({
      name: z.string(),
      status: z.enum(["healthy", "degraded", "down"]),
      latencyMs: z.number()
    })
  )
});

const usersSchema = z.array(
  z.object({
    id: z.string(),
    email: z.string().email(),
    status: z.enum(["active", "blocked"]),
    createdAt: z.string(),
    lastLoginAt: z.string().nullable()
  })
);

/**
 * Получить access token из localStorage или cookies
 */
function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem("auth_access_token");
}

async function requestJson<T>(path: string, token?: string): Promise<T> {
  const accessToken = token || getAccessToken();
  
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    headers,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getDashboardSummary(token?: string): Promise<DashboardSummary> {
  if (USE_MOCKS) {
    return dashboardSchema.parse(mockDashboard);
  }

  const data = await requestJson<unknown>("/admin/health/summary", token);
  return dashboardSchema.parse(data);
}

export async function getUsers(token?: string): Promise<AdminUser[]> {
  if (USE_MOCKS) {
    return usersSchema.parse(mockUsers);
  }

  const data = await requestJson<unknown>("/admin/users", token);

  if (typeof data === "object" && data !== null && "items" in data) {
    const items = (data as { items: unknown }).items;
    return usersSchema.parse(items);
  }

  return usersSchema.parse(data);
}
