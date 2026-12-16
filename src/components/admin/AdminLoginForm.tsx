'use client';

import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Return to public portfolio</span>
      </Link>

      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 space-y-5 shadow-2xl"
      >
        <div className="space-y-2 border-b border-ink/10 pb-4">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Private Studio Access</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-ink">
            Administrator Sign In
          </h1>
          <p className="text-xs text-muted">
            Protected by scrypt hashing, HTTP-only sessions, and rate limiting.
          </p>
        </div>

        <div>
          <label
            htmlFor="login-email"
            className="block font-mono text-xs uppercase text-muted mb-1.5"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@example.com"
            className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block font-mono text-xs uppercase text-muted mb-1.5"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3 text-xs text-danger"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-accent px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-canvas hover:brightness-110 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In to Studio"}
        </button>
      </form>
    </div>
  );
}
