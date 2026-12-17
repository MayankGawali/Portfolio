'use client';

import { Braces, CheckCircle2, Play, Shield, Terminal, Workflow } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const SAMPLE_PAYLOAD = `{
  "title": "Portfolio Architecture Upgrade",
  "category": "Full-Stack Systems",
  "status": "PRODUCTION",
  "techStack": ["Next.js 16", "TypeScript", "Prisma 7", "PostgreSQL"],
  "isPublished": true
}`;

const AUTH_STEPS = [
  {
    step: "01",
    title: "Origin & Rate Limiter",
    detail:
      "verifySameOrigin checks Origin/Referer against configured hosts before checkRateLimit enforces per-IP sliding windows.",
  },
  {
    step: "02",
    title: "scrypt Password Verification",
    detail:
      "Passwords are verified using random 16-byte salts with constant-time timingSafeEqual comparison — never plaintext.",
  },
  {
    step: "03",
    title: "HTTP-Only Session Token + DB Lookup",
    detail:
      "Signed jose JWT carries the session reference; privileged routes verify an active non-expired AdminSession row in PostgreSQL.",
  },
  {
    step: "04",
    title: "Audit Trail & Cache Revalidation",
    detail:
      "Every mutation appends an AdminAuditLog record and invokes revalidateTag/revalidatePath cleanly.",
  },
];

export function EngineeringSandbox() {
  const [tab, setTab] = useState<"json" | "auth" | "pipeline" | "query">("auth");
  const [jsonInput, setJsonInput] = useState(SAMPLE_PAYLOAD);
  const [activeAuthStep, setActiveAuthStep] = useState(0);
  const [selectedEndpoint, setSelectedEndpoint] = useState<
    "/api/health" | "/api/github" | "/api/ai/explore"
  >("/api/health");
  const [queryResult, setQueryResult] = useState<{
    status: number;
    latencyMs: number;
    body: string;
  } | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);

  async function runLiveQuery() {
    setQueryLoading(true);
    const started = performance.now();
    try {
      const isPost = selectedEndpoint === "/api/ai/explore";
      const res = await fetch(selectedEndpoint, {
        method: isPost ? "POST" : "GET",
        headers: isPost ? { "Content-Type": "application/json" } : undefined,
        body: isPost
          ? JSON.stringify({ query: "Next.js PostgreSQL full-stack" })
          : undefined,
      });
      const data = await res.json();
      setQueryResult({
        status: res.status,
        latencyMs: Math.round(performance.now() - started),
        body: JSON.stringify(data, null, 2),
      });
    } catch (err) {
      setQueryResult({
        status: 0,
        latencyMs: Math.round(performance.now() - started),
        body: err instanceof Error ? err.message : "Request failed",
      });
    } finally {
      setQueryLoading(false);
    }
  }

  let parsedJson: { ok: true; formatted: string; keys: string[] } | { ok: false; error: string };
  try {
    const obj = JSON.parse(jsonInput);
    const keys =
      obj && typeof obj === "object" && !Array.isArray(obj)
        ? Object.keys(obj)
        : [];
    parsedJson = {
      ok: true,
      formatted: JSON.stringify(obj, null, 2),
      keys,
    };
  } catch (err) {
    parsedJson = {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid JSON",
    };
  }

  return (
    <section className="py-16 sm:py-20 hairline-t">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs tracking-[0.22em] text-accent uppercase">
              Interactive Engineering Sandbox
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink">
              Inspect Live Security &amp; Schema Patterns
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Client-isolated demonstrations of request verification, JSON
              contract validation, and caching boundaries used inside this
              application.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab("auth")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs",
                tab === "auth"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:text-ink"
              )}
            >
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Auth Flow
            </button>
            <button
              type="button"
              onClick={() => setTab("json")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs",
                tab === "json"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:text-ink"
              )}
            >
              <Braces className="h-3.5 w-3.5" aria-hidden="true" />
              JSON Validator
            </button>
            <button
              type="button"
              onClick={() => setTab("pipeline")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs",
                tab === "pipeline"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:text-ink"
              )}
            >
              <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
              Cache Boundary
            </button>
            <button
              type="button"
              onClick={() => setTab("query")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs",
                tab === "query"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:text-ink"
              )}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              API Query Runner
            </button>
          </div>
        </div>

        {tab === "auth" && (
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-ink/12 bg-surface p-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-2">
              {AUTH_STEPS.map((item, idx) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveAuthStep(idx)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors",
                    activeAuthStep === idx
                      ? "border-accent/50 bg-accent/10 text-ink"
                      : "border-ink/10 bg-panel/60 text-muted hover:text-ink"
                  )}
                >
                  <span className="font-mono text-xs text-accent">{item.step}</span>
                  <span className="font-display text-sm font-semibold">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
            <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-ink/10 bg-canvas p-6 space-y-4">
              <div className="space-y-2">
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-warm">
                  Stage {AUTH_STEPS[activeAuthStep].step}
                </span>
                <h3 className="font-display text-xl font-bold text-ink">
                  {AUTH_STEPS[activeAuthStep].title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {AUTH_STEPS[activeAuthStep].detail}
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs text-accent">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Verified in src/lib/security.ts &amp; src/lib/auth.ts</span>
              </div>
            </div>
          </div>
        )}

        {tab === "json" && (
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-ink/12 bg-surface p-6 lg:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted">
                  Client-Sandboxed Input
                </span>
                <button
                  type="button"
                  onClick={() => setJsonInput(SAMPLE_PAYLOAD)}
                  className="font-mono text-[11px] text-accent hover:underline"
                >
                  Reset Sample
                </button>
              </div>
              <textarea
                rows={9}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                aria-label="JSON payload validator input"
                className="w-full rounded-xl border border-ink/15 bg-canvas p-3.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              <span className="font-mono text-xs text-muted">
                Structural Validation Output
              </span>
              {parsedJson.ok ? (
                <div className="space-y-2">
                  <div className="rounded-lg border border-success/40 bg-success/10 px-3 py-2 font-mono text-xs text-success">
                    Valid JSON · {parsedJson.keys.length} top-level key(s)
                  </div>
                  <pre className="max-h-52 overflow-auto rounded-xl border border-ink/10 bg-canvas p-3.5 font-mono text-xs text-ink/90">
                    {parsedJson.formatted}
                  </pre>
                </div>
              ) : (
                <div className="rounded-xl border border-danger/40 bg-danger/10 p-4 font-mono text-xs text-danger">
                  Syntax Error: {parsedJson.error}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "pipeline" && (
          <div className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs text-accent">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <span>Next.js 16 Cache Components + Prisma 7 Data Flow</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              {[
                {
                  title: "1. Public Cache Tag",
                  desc: "Public routes query PostgreSQL under cacheTag('portfolio-content') via 'use cache'.",
                },
                {
                  title: "2. Isolated Retrieval",
                  desc: "AI search only reads published projections — never drafts, messages, or AdminSession rows.",
                },
                {
                  title: "3. Mutation & Snapshot",
                  desc: "Admin PATCH writes a ProjectRevision snapshot inside a Prisma $transaction.",
                },
                {
                  title: "4. Instant Invalidation",
                  desc: "revalidatePortfolio() expires cacheTag & refreshes every dedicated App Router route.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-ink/10 bg-canvas p-4 space-y-1.5"
                >
                  <p className="font-display text-sm font-bold text-ink">
                    {card.title}
                  </p>
                  <p className="text-xs leading-relaxed text-muted">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "query" && (
          <div className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { path: "/api/health", label: "GET /api/health" },
                    { path: "/api/github", label: "GET /api/github" },
                    { path: "/api/ai/explore", label: "POST /api/ai/explore" },
                  ] as const
                ).map((ep) => (
                  <button
                    key={ep.path}
                    type="button"
                    onClick={() => setSelectedEndpoint(ep.path)}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 font-mono text-xs",
                      selectedEndpoint === ep.path
                        ? "border-accent bg-accent/15 text-accent"
                        : "border-ink/12 bg-panel text-muted hover:text-ink"
                    )}
                  >
                    {ep.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={queryLoading}
                onClick={() => void runLiveQuery()}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas uppercase hover:brightness-110 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{queryLoading ? "Executing..." : "Run Query"}</span>
              </button>
            </div>

            {queryResult ? (
              <div className="space-y-2">
                <div className="flex items-center gap-4 font-mono text-xs">
                  <span className="text-accent">
                    Status: {queryResult.status || "ERR"}
                  </span>
                  <span className="text-warm">
                    Latency: {queryResult.latencyMs} ms
                  </span>
                </div>
                <pre className="max-h-64 overflow-auto rounded-xl border border-ink/10 bg-canvas p-4 font-mono text-xs text-ink/90">
                  {queryResult.body}
                </pre>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-ink/12 bg-canvas/50 p-6 text-center font-mono text-xs text-subtle">
                Select a live portfolio endpoint above and click &ldquo;Run Query&rdquo; to inspect real JSON response &amp; latency.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
