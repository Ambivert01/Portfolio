"use client";
import { useState, useEffect, useCallback } from "react";
import AdminShell from "./AdminShell";

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("admin_token");
    if (t) setToken(t);
  }, []);

  async function login() {
    setLoading(true);
    setErr("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setErr("Wrong password"); return; }
    localStorage.setItem("admin_token", data.token);
    setToken(data.token);
  }

  function logout() {
    localStorage.removeItem("admin_token");
    setToken(null);
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="w-full max-w-sm rounded-xl border border-border bg-bg-elevated p-8 flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Admin Access</p>
          <h1 className="font-display text-2xl font-medium text-fg">Portfolio Admin</h1>
          <input
            type="password"
            value={pw}
            onChange={e => setPw(e.target.value)}
            onKeyDown={e => e.key === "Enter" && login()}
            placeholder="Password"
            className="rounded-md border border-border bg-bg-inset px-3 py-2 text-sm text-fg outline-none focus:border-accent"
          />
          {err && <p className="text-xs text-red-400">{err}</p>}
          <button
            onClick={login}
            disabled={loading}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Checking..." : "Enter"}
          </button>
        </div>
      </div>
    );
  }

  return <AdminShell token={token} onLogout={logout} />;
}
