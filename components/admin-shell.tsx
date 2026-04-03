"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const menu = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/approvals", label: "Approvals" },
  { href: "/admin/llm-providers", label: "LLM Providers" }
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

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
                padding: "10px 12px"
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          onClick={() => {
            document.cookie = "admin_token=; Max-Age=0; path=/";
            router.push("/login");
          }}
          style={{
            marginTop: 20,
            width: "100%",
            border: 0,
            background: "#b91c1c",
            color: "white",
            borderRadius: 8,
            padding: "10px 12px",
            cursor: "pointer"
          }}
        >
          Logout
        </button>
      </aside>

      <main style={{ padding: 24 }}>{children}</main>
    </div>
  );
}
