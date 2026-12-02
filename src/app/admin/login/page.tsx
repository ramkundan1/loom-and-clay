"use client";

import React, { useState } from "react";
import { Lock, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json() as { success?: boolean; error?: string; usingDefaultPasscode?: boolean };
      if (!res.ok || !data.success) {
        setError(data.error || "Incorrect passcode.");
        setLoading(false);
        return;
      }
      router.push("/admin/orders");
    } catch {
      setError("Network error. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1F1A17] p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-xl font-bold text-white">
            L&C
          </div>
          <h1 className="font-display text-2xl font-semibold text-white">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-[#C2B7A9]">Loom & Clay · Artisan Export Management</p>
        </div>

        <form onSubmit={handleLogin} className="rounded-3xl border border-[#3A312B] bg-[#2A2320] p-8">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#C2B7A9]">
            Admin Passcode
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8F83]" />
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter admin passcode"
              required
              autoFocus
              className="w-full rounded-xl border border-[#3A312B] bg-[#1F1A17] py-3 pl-10 pr-4 text-sm text-white placeholder:text-[#6B5F57] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {error && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-900/30 px-3 py-2 text-xs text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 w-full rounded-full bg-[var(--accent)] py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="mt-5 text-center text-xs text-[#6B5F57]">
            Protected by your <span className="font-mono text-[#9B8F83]">ADMIN_PASSCODE</span> environment variable.
          </p>
        </form>
      </div>
    </div>
  );
}
