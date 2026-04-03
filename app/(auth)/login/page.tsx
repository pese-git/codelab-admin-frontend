"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@codelab.local");
  const [password, setPassword] = useState("password");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!email || !password) {
      return;
    }

    document.cookie = "admin_token=demo-admin-token; path=/; max-age=86400";
    router.push("/admin/dashboard");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24
      }}
    >
      <form
        onSubmit={onSubmit}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "var(--card)",
          borderRadius: 16,
          padding: 24,
          boxShadow: "0 12px 28px rgba(15, 23, 42, 0.08)"
        }}
      >
        <h1 style={{ marginTop: 0 }}>Admin Login</h1>
        <p style={{ color: "#475569" }}>MVP-заглушка. Подключите OAuth/JWT на следующем шаге.</p>

        <label style={{ display: "grid", gap: 8, marginBottom: 12 }}>
          <span>Email</span>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
          />
        </label>

        <label style={{ display: "grid", gap: 8, marginBottom: 16 }}>
          <span>Password</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            style={{ padding: 10, borderRadius: 8, border: "1px solid #cbd5e1" }}
          />
        </label>

        <button
          type="submit"
          style={{
            width: "100%",
            border: 0,
            background: "var(--accent)",
            color: "white",
            borderRadius: 10,
            padding: "12px 14px",
            cursor: "pointer"
          }}
        >
          Sign in
        </button>
      </form>
    </div>
  );
}
