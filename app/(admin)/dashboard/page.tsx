"use client";

import { useEffect, useState } from "react";

import { getDashboardSummary } from "@/lib/api";
import type { DashboardSummary } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return <p>Failed to load dashboard: {error}</p>;
  }

  if (!data) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <section>
      <h1>System Dashboard</h1>
      <p>
        Overall status: <b>{data.overallStatus}</b> | Updated at: {new Date(data.updatedAt).toLocaleString()}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
        <Card title="Pending approvals" value={String(data.pendingApprovals)} />
        <Card title="Active sessions" value={String(data.activeSessions)} />
        <Card title="Services" value={String(data.services.length)} />
      </div>

      <h2 style={{ marginTop: 24 }}>Services</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 12 }}>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Status</Th>
            <Th>Latency</Th>
          </tr>
        </thead>
        <tbody>
          {data.services.map((service) => (
            <tr key={service.name}>
              <Td>{service.name}</Td>
              <Td>{service.status}</Td>
              <Td>{service.latencyMs} ms</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <article style={{ background: "#fff", borderRadius: 12, padding: 16, boxShadow: "0 4px 12px rgba(2,6,23,.06)" }}>
      <div style={{ color: "#64748b", fontSize: 14 }}>{title}</div>
      <div style={{ fontWeight: 700, fontSize: 24, marginTop: 4 }}>{value}</div>
    </article>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0", padding: 10 }}>{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td style={{ borderBottom: "1px solid #e2e8f0", padding: 10 }}>{children}</td>;
}
