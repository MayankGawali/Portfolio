'use client';

import { useState, type FormEvent } from "react";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export function AdminSetupForm({
  requiresSetupToken,
}: {
  requiresSetupToken: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 12) {
      setError("Password must be at least 12 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, setupToken }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to complete administrator setup.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during administrator setup.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="w-full max-w-md rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 space-y-5 shadow-2xl"
    >
      <div className="space-y-2 border-b border-ink/10 pb-4">
        <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Initial Studio Setup</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Create Administrator Account
        </h1>
        <p className="text-xs leading-relaxed text-muted">
          One-time initialization. Once created, public registration is
          permanently disabled.
        </p>
      </div>

      <div>
        <label
          htmlFor="setup-name"
          className="block font-mono text-xs uppercase text-muted mb-1.5"
        >
          Display Name
        </label>
        <input
          id="setup-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
          className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="setup-email"
          className="block font-mono text-xs uppercase text-muted mb-1.5"
        >
          Administrator Email
        </label>
        <input
          id="setup-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="setup-password"
          className="block font-mono text-xs uppercase text-muted mb-1.5"
        >
          Password (min 12 chars)
        </label>
        <input
          id="setup-password"
          type="password"
          required
          minLength={12}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="setup-confirm"
          className="block font-mono text-xs uppercase text-muted mb-1.5"
        >
          Confirm Password
        </label>
        <input
          id="setup-confirm"
          type="password"
          required
          minLength={12}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      </div>

      {requiresSetupToken && (
        <div>
          <label
            htmlFor="setup-token"
            className="block font-mono text-xs uppercase text-warm mb-1.5"
          >
            ADMIN_SETUP_TOKEN
          </label>
          <input
            id="setup-token"
            type="password"
            required
            value={setupToken}
            onChange={(e) => setSetupToken(e.target.value)}
            className="w-full rounded-xl border border-warm/40 bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-3 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-accent px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-canvas hover:brightness-110 disabled:opacity-60"
      >
        {loading ? "Initializing..." : "Initialize Admin Console"}
      </button>
    </form>
  );
}
