"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

const menu = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/approvals", label: "Approvals" },
  { href: "/admin/llm-providers", label: "LLM Providers" }
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const auth = useAuth();

  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: "100vh" }}>
      <aside style={{ background: "#0b1b34", color: "#dbeafe", padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>CodeLab Admin</h2>
        <nav style={{ display: "grid", gap: 8 }}>
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                background: pathname === item.href ? "#12305b" : "transparent",
                borderRadius: 8,
                padding: "10px 12px",
                color: "inherit",
                textDecoration: "none",
                transition: "background 0.2s"
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {auth.user && (
          <div style={{ marginTop: 20, padding: 12, background: "#1e3a5f", borderRadius: 8, fontSize: 12 }}>
            <div style={{ color: "#94a3b8", marginBottom: 4 }}>Logged in as:</div>
            <div style={{ color: "#f1f5f9", wordBreak: "break-all" }}>{auth.user.sub.substring(0, 8)}...</div>
          </div>
        )}

        <button
          onClick={() => auth.logout()}
          disabled={auth.isLoading}
          style={{
            marginTop: 20,
            width: "100%",
            border: 0,
            background: auth.isLoading ? "#7f1d1d" : "#b91c1c",
            color: "white",
            borderRadius: 8,
            padding: "10px 12px",
            cursor: auth.isLoading ? "wait" : "pointer",
            fontWeight: 500,
            transition: "background 0.2s"
          }}
        >
          {auth.isLoading ? "..." : "Logout"}
        </button>
      </aside>

      <main style={{ padding: 24 }}>{children}</main>
    </div>
  );
}
