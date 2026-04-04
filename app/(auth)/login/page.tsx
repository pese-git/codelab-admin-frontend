"use client";

import { FormEvent, useState } from "react";
import { useAuth } from "@/hooks/use-auth";

export default function LoginPage() {
  const auth = useAuth();
  const [username, setUsername] = useState("testuser");
  const [password, setPassword] = useState("password");
  const [localError, setLocalError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError(null);

    if (!username || !password) {
      setLocalError("Username and password are required");
      return;
    }

    const result = await auth.login(username, password);
    if (!result.success) {
      setLocalError(result.error || "Login failed");
    }
  };

  const errorMessage = localError || auth.error;

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      }}
    >
      <form
        onSubmit={onSubmit}
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#fff",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)"
        }}
      >
        <h1 style={{ marginTop: 0, color: "#0f172a" }}>CodeLab Admin</h1>
        <p style={{ color: "#64748b", marginBottom: 24 }}>Sign in to access the administration panel</p>

        {errorMessage && (
          <div
            style={{
              background: "#fee2e2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
              fontSize: 14
            }}
          >
            {errorMessage}
          </div>
        )}

        <label style={{ display: "grid", gap: 8, marginBottom: 16 }}>
          <span style={{ fontWeight: 500, color: "#1e293b" }}>Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            type="text"
            placeholder="testuser"
            disabled={auth.isLoading}
            style={{
              padding: 12,
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              fontSize: 14,
              opacity: auth.isLoading ? 0.6 : 1
            }}
          />
        </label>

        <label style={{ display: "grid", gap: 8, marginBottom: 24 }}>
          <span style={{ fontWeight: 500, color: "#1e293b" }}>Password</span>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="••••••••"
            disabled={auth.isLoading}
            style={{
              padding: 12,
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              fontSize: 14,
              opacity: auth.isLoading ? 0.6 : 1
            }}
          />
        </label>

        <button
          type="submit"
          disabled={auth.isLoading}
          style={{
            width: "100%",
            border: 0,
            background: auth.isLoading ? "#cbd5e1" : "#667eea",
            color: "white",
            borderRadius: 10,
            padding: "12px 14px",
            cursor: auth.isLoading ? "wait" : "pointer",
            fontWeight: 500,
            fontSize: 16,
            transition: "background 0.2s"
          }}
        >
          {auth.isLoading ? "Signing in..." : "Sign in"}
        </button>

        <hr style={{ margin: "20px 0", border: "none", borderTop: "1px solid #e2e8f0" }} />

        <p style={{ color: "#64748b", fontSize: 12, marginBottom: 0 }}>
          <strong>Demo credentials:</strong>
          <br />
          Username: <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: 4 }}>testuser</code>
          <br />
          Password: <code style={{ background: "#f1f5f9", padding: "2px 6px", borderRadius: 4 }}>password</code>
        </p>
      </form>
    </div>
  );
}
