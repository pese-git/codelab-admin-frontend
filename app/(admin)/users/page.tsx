"use client";

import { useEffect, useMemo, useState } from "react";

import { getUsers } from "@/lib/api";
import type { AdminUser } from "@/lib/types";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    getUsers().then(setUsers).catch(() => setUsers([]));
  }, []);

  const filtered = useMemo(
    () => users.filter((user) => user.email.toLowerCase().includes(query.toLowerCase())),
    [users, query]
  );

  return (
    <section>
      <h1>Users</h1>
      <p>Поиск и базовое управление пользователями (MVP).</p>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by email"
        style={{ marginBottom: 12, width: "100%", maxWidth: 360, padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
      />

      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: 12 }}>
        <thead>
          <tr>
            <Th>ID</Th>
            <Th>Email</Th>
            <Th>Status</Th>
            <Th>Last Login</Th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((user) => (
            <tr key={user.id}>
              <Td>{user.id}</Td>
              <Td>{user.email}</Td>
              <Td>{user.status}</Td>
              <Td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0", padding: 10 }}>{children}</th>;
}

function Td({ children }: { children: React.ReactNode }) {
  return <td style={{ borderBottom: "1px solid #e2e8f0", padding: 10 }}>{children}</td>;
}
