'use client';

import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Copy,
  FolderGit2,
  Image as ImageIcon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import {
  ConfirmDialog,
  FileUploadButton,
  inputCls,
  labelCls,
  type AdminToast,
} from "@/components/admin/AdminShared";

type AuditReport = {
  checkedAt: string;
  score: number;
  summary: { high: number; medium: number; low: number; total: number };
  issues: Array<{
    id: string;
    severity: "high" | "medium" | "low";
    entity: string;
    title: string;
    detail: string;
    targetTab: string;
    targetId?: string;
  }>;
};

type AiStatusResponse = {
  status: {
    enabled: boolean;
    provider: "openai" | "gemini" | "anthropic" | "retrieval";
    model: string | null;
    configuredKeys: { openai: boolean; gemini: boolean; anthropic: boolean };
    dailyBudget: number;
    usedToday: number;
    systemNotes: string | null;
  };
  logs: Array<{
    id: string;
    feature: string;
    provider: string;
    model: string | null;
    queryPreview: string | null;
    latencyMs: number;
    status: string;
    errorMessage: string | null;
    createdAt: string;
  }>;
};

export function AdminAiAndAuditorPanel({
  onNotify,
  onJumpToTab,
}: {
  onNotify: (toast: AdminToast) => void;
  onJumpToTab: (tab: string) => void;
}) {
  const [audit, setAudit] = useState<AuditReport | null>(null);
  const [auditing, setAuditing] = useState(false);

  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState<
    "auto" | "openai" | "gemini" | "anthropic" | "retrieval"
  >("auto");
  const [aiModel, setAiModel] = useState("");
  const [aiBudget, setAiBudget] = useState(120);
  const [savingAi, setSavingAi] = useState(false);

  const [copilotTask, setCopilotTask] = useState<
    "project_case_study" | "seo_metadata" | "about_polish" | "enquiry_summary"
  >("project_case_study");
  const [copilotTitle, setCopilotTitle] = useState("");
  const [copilotStack, setCopilotStack] = useState("");
  const [copilotNotes, setCopilotNotes] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotResult, setCopilotResult] = useState<{
    mode: string;
    provider: string;
    message?: string;
    draft?: string | null;
  } | null>(null);

  async function loadAudit() {
    setAuditing(true);
    try {
      const res = await fetch("/api/admin/audit-quality");
      const json = (await res.json()) as { ok: boolean; data?: AuditReport };
      if (json.ok && json.data) setAudit(json.data);
    } finally {
      setAuditing(false);
    }
  }

  async function loadAiSettings() {
    const res = await fetch("/api/admin/ai/settings");
    const json = (await res.json()) as { ok: boolean; data?: AiStatusResponse };
    if (json.ok && json.data) {
      setAiStatus(json.data);
      setAiEnabled(json.data.status.enabled);
      setAiProvider(json.data.status.provider);
      setAiModel(json.data.status.model || "");
      setAiBudget(json.data.status.dailyBudget);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/audit-quality")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: AuditReport }) => {
        if (active && json.ok && json.data) setAudit(json.data);
      })
      .catch(() => {});
    fetch("/api/admin/ai/settings")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: AiStatusResponse }) => {
        if (active && json.ok && json.data) {
          setAiStatus(json.data);
          setAiEnabled(json.data.status.enabled);
          setAiProvider(json.data.status.provider);
          setAiModel(json.data.status.model || "");
          setAiBudget(json.data.status.dailyBudget);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function saveAiConfig(e: FormEvent) {
    e.preventDefault();
    setSavingAi(true);
    try {
      const res = await fetch("/api/admin/ai/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aiEnabled,
          aiProvider,
          aiModel: aiModel || null,
          aiDailyBudget: Number(aiBudget) || 120,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        onNotify({
          type: "error",
          message: json.error || "Could not update AI configuration.",
        });
        return;
      }
      onNotify({
        type: "success",
        message: "AI settings saved cleanly.",
      });
      await loadAiSettings();
    } finally {
      setSavingAi(false);
    }
  }

  async function runCopilot(e: FormEvent) {
    e.preventDefault();
    setCopilotLoading(true);
    setCopilotResult(null);
    try {
      const res = await fetch("/api/admin/ai/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: copilotTask,
          title: copilotTitle || undefined,
          techStack: copilotStack
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          notes: copilotNotes,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: {
          mode: string;
          provider: string;
          message?: string;
          draft?: string | null;
        };
      };
      if (!res.ok || !json.ok || !json.data) {
        onNotify({
          type: "error",
          message: json.error || "Copilot request failed.",
        });
        return;
      }
      setCopilotResult(json.data);
    } finally {
      setCopilotLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* 1. Content Quality Auditor */}
      <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Content Quality Auditor
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">
              Database &amp; SEO Completeness Check
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void loadAudit()}
            disabled={auditing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-panel px-3.5 py-2 font-mono text-xs text-ink hover:border-accent/50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${auditing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Re-Scan Database
          </button>
        </div>

        {audit && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-accent/35 bg-accent/10 p-4">
                <p className="font-mono text-[10px] uppercase text-accent">
                  Health Score
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">
                  {audit.score} / 100
                </p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-canvas p-4">
                <p className="font-mono text-[10px] uppercase text-danger">
                  High Priority
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">
                  {audit.summary.high}
                </p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-canvas p-4">
                <p className="font-mono text-[10px] uppercase text-warm">
                  Medium
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">
                  {audit.summary.medium}
                </p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-canvas p-4">
                <p className="font-mono text-[10px] uppercase text-muted">
                  Low / Drafts
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-ink">
                  {audit.summary.low}
                </p>
              </div>
            </div>

            {audit.issues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-xl border border-success/40 bg-success/10 p-4 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>All checked portfolio records pass quality checks.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {audit.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-canvas p-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                            issue.severity === "high"
                              ? "bg-danger/15 text-danger"
                              : issue.severity === "medium"
                                ? "bg-warm/15 text-warm"
                                : "bg-panel text-muted"
                          }`}
                        >
                          {issue.severity}
                        </span>
                        <span className="font-mono text-[10px] text-subtle">
                          {issue.entity}
                        </span>
                      </div>
                      <p className="font-display text-sm font-bold text-ink">
                        {issue.title}
                      </p>
                      <p className="text-xs text-muted">{issue.detail}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToTab(issue.targetTab)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-surface px-3 py-1.5 font-mono text-xs text-accent hover:border-accent/50"
                    >
                      <span>Open Editor</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2. Portfolio Intelligence Copilot */}
      <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-5">
        <div className="border-b border-ink/10 pb-4">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            Portfolio Intelligence Copilot
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-ink">
            AI-Assisted Documentation Drafter
          </h2>
          <p className="mt-1 text-xs text-muted">
            Drafts case studies, SEO tags, or polished prose strictly from notes
            you supply. Nothing is published automatically.
          </p>
        </div>

        <form onSubmit={runCopilot} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Draft Task</label>
              <select
                className={inputCls}
                value={copilotTask}
                onChange={(e) =>
                  setCopilotTask(
                    e.target.value as
                      | "project_case_study"
                      | "seo_metadata"
                      | "about_polish"
                      | "enquiry_summary"
                  )
                }
              >
                <option value="project_case_study">Project Case Study</option>
                <option value="seo_metadata">SEO Title &amp; Description</option>
                <option value="about_polish">Polish Professional Summary</option>
                <option value="enquiry_summary">Summarize Client Enquiry</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Project / Topic Title</label>
              <input
                className={inputCls}
                value={copilotTitle}
                onChange={(e) => setCopilotTitle(e.target.value)}
                placeholder="Optional project or headline"
              />
            </div>
            <div>
              <label className={labelCls}>Verified Tech Stack</label>
              <input
                className={inputCls}
                value={copilotStack}
                onChange={(e) => setCopilotStack(e.target.value)}
                placeholder="Next.js, Prisma, FastAPI"
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Authentic Source Notes *</label>
            <textarea
              required
              rows={4}
              value={copilotNotes}
              onChange={(e) => setCopilotNotes(e.target.value)}
              placeholder="Paste bullet notes, README excerpts, or architecture details..."
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={copilotLoading || copilotNotes.trim().length < 5}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-mono text-xs font-semibold text-canvas uppercase disabled:opacity-40"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {copilotLoading ? "Generating Draft..." : "Generate Editable Draft"}
          </button>
        </form>

        {copilotResult && (
          <div className="rounded-xl border border-ink/12 bg-canvas p-5 space-y-3">
            {copilotResult.mode === "unconfigured" ? (
              <div className="flex items-start gap-2.5 text-xs text-warm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold">LLM Provider Key Required</p>
                  <p className="text-muted">{copilotResult.message}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase text-accent">
                    Editable Draft ({copilotResult.provider})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (copilotResult.draft) {
                        void navigator.clipboard.writeText(copilotResult.draft);
                        onNotify({
                          type: "success",
                          message: "Draft copied to clipboard.",
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-accent hover:underline"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy
                  </button>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-ink">
                  {copilotResult.draft}
                </pre>
              </>
            )}
          </div>
        )}
      </section>

      {/* 3. AI Provider Configuration & Request Logs */}
      <section className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-5">
        <div className="border-b border-ink/10 pb-4">
          <h2 className="font-display text-2xl font-bold text-ink">
            AI Provider &amp; Rate Budget Configuration
          </h2>
          <p className="text-xs text-muted">
            API secrets remain server-side in environment variables.
          </p>
        </div>

        {aiStatus && (
          <div className="flex flex-wrap gap-2">
            {(["openai", "gemini", "anthropic"] as const).map((p) => (
              <span
                key={p}
                className={`rounded-md border px-3 py-1 font-mono text-[11px] uppercase ${
                  aiStatus.status.configuredKeys[p]
                    ? "border-success/40 bg-success/10 text-success"
                    : "border-ink/12 bg-canvas text-subtle"
                }`}
              >
                {p}: {aiStatus.status.configuredKeys[p] ? "Key Configured" : "Not Set"}
              </span>
            ))}
            <span className="rounded-md border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-[11px] text-accent">
              24h Usage: {aiStatus.status.usedToday} / {aiStatus.status.dailyBudget}
            </span>
          </div>
        )}

        <form onSubmit={saveAiConfig} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Provider Preference</label>
            <select
              className={inputCls}
              value={aiProvider}
              onChange={(e) =>
                setAiProvider(
                  e.target.value as
                    | "auto"
                    | "openai"
                    | "gemini"
                    | "anthropic"
                    | "retrieval"
                )
              }
            >
              <option value="auto">Auto (Configured Keys → Retrieval)</option>
              <option value="openai">OpenAI / Compatible</option>
              <option value="gemini">Google Gemini</option>
              <option value="anthropic">Anthropic Claude</option>
              <option value="retrieval">Grounded Retrieval Only</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Model Override (Optional)</label>
            <input
              className={inputCls}
              value={aiModel}
              onChange={(e) => setAiModel(e.target.value)}
              placeholder="e.g. gpt-4o-mini"
            />
          </div>
          <div>
            <label className={labelCls}>24h Request Budget</label>
            <input
              type="number"
              min={1}
              max={10000}
              className={inputCls}
              value={aiBudget}
              onChange={(e) => setAiBudget(Number(e.target.value))}
            />
          </div>

          <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 font-mono text-xs text-ink">
              <input
                type="checkbox"
                checked={aiEnabled}
                onChange={(e) => setAiEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#38e8c6]"
              />
              Enable public NOVA &amp; AI Assistants
            </label>
            <button
              type="submit"
              disabled={savingAi}
              className="rounded-lg bg-accent px-5 py-2 font-mono text-xs font-semibold text-canvas uppercase disabled:opacity-50"
            >
              {savingAi ? "Saving..." : "Save AI Config"}
            </button>
          </div>
        </form>

        {aiStatus && aiStatus.logs.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
              Recent AI Requests
            </p>
            <div className="max-h-60 overflow-y-auto space-y-1.5">
              {aiStatus.logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink/8 bg-canvas px-3 py-2 font-mono text-[11px]"
                >
                  <span className="text-ink">
                    [{log.feature}]{" "}
                    <span className="text-accent">{log.provider}</span> ·{" "}
                    {log.queryPreview || "—"}
                  </span>
                  <span className="text-subtle">
                    {log.status} · {log.latencyMs}ms
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

type MediaRecord = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  storageProvider: string;
  publicUrl: string;
  altText: string | null;
  createdAt: string;
};

export function AdminMediaLibraryPanel({
  onNotify,
  onMutated,
}: {
  onNotify: (toast: AdminToast) => void;
  onMutated: () => void;
}) {
  const [assets, setAssets] = useState<MediaRecord[]>([]);
  const [totalBytes, setTotalBytes] = useState(0);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MediaRecord | null>(null);

  async function loadMedia() {
    const res = await fetch("/api/admin/media");
    const json = (await res.json()) as {
      ok: boolean;
      data?: { assets: MediaRecord[]; totalBytes: number };
    };
    if (json.ok && json.data) {
      setAssets(json.data.assets);
      setTotalBytes(json.data.totalBytes);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/media")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: { assets: MediaRecord[]; totalBytes: number } }) => {
        if (active && json.ok && json.data) {
          setAssets(json.data.assets);
          setTotalBytes(json.data.totalBytes);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function updateAlt(id: string, altText: string) {
    const res = await fetch(`/api/admin/media/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ altText }),
    });
    if (res.ok) {
      onNotify({ type: "success", message: "Alt text saved." });
      await loadMedia();
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await fetch(`/api/admin/media/${deleteTarget.id}`, { method: "DELETE" });
    setDeleteTarget(null);
    onNotify({ type: "success", message: "Media record deleted." });
    await loadMedia();
    onMutated();
  }

  const filtered = assets.filter(
    (a) =>
      !search.trim() ||
      a.originalName.toLowerCase().includes(search.toLowerCase()) ||
      (a.altText || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Media Asset Library ({assets.length})
          </h2>
          <p className="text-xs text-muted">
            Validated uploads across local/object storage ·{" "}
            {(totalBytes / (1024 * 1024)).toFixed(2)} MB stored
          </p>
        </div>

        <FileUploadButton
          label="Upload Image Asset"
          accept="image/png,image/jpeg,image/webp,image/gif"
          kind="image"
          onUploaded={() => {
            onNotify({ type: "success", message: "Asset uploaded to library." });
            void loadMedia();
            onMutated();
          }}
          onError={(err) => onNotify({ type: "error", message: err })}
        />
      </div>

      <input
        className={inputCls}
        placeholder="Filter media by filename or alt text..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 text-center font-mono text-xs text-subtle">
          No media assets match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => (
            <div
              key={asset.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/12 bg-surface p-4 space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] text-subtle">
                  <span className="truncate">{asset.originalName}</span>
                  <span>{Math.max(1, Math.round(asset.sizeBytes / 1024))} KB</span>
                </div>
                {asset.mimeType.startsWith("image/") ? (
                  <Image
                    src={asset.publicUrl}
                    alt={asset.altText || asset.originalName}
                    width={400}
                    height={144}
                    unoptimized
                    className="h-36 w-full rounded-lg border border-ink/10 object-cover bg-canvas"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-lg border border-ink/10 bg-canvas">
                    <ImageIcon className="h-8 w-8 text-subtle" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <input
                  className={inputCls}
                  defaultValue={asset.altText || ""}
                  placeholder="Descriptive alt text..."
                  onBlur={(e) => {
                    if (e.target.value !== (asset.altText || "")) {
                      void updateAlt(asset.id, e.target.value);
                    }
                  }}
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(asset.publicUrl);
                      onNotify({
                        type: "success",
                        message: "Asset URL copied.",
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded border border-ink/15 px-2.5 py-1 font-mono text-[11px] text-accent"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(asset)}
                    className="rounded border border-danger/30 p-1.5 text-danger"
                    aria-label={`Delete ${asset.originalName}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Record"
        description={`Remove "${deleteTarget?.originalName}" from the media index?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminGitHubStudioPanel({
  onNotify,
}: {
  onNotify: (toast: AdminToast) => void;
}) {
  const [syncing, setSyncing] = useState(false);
  const [data, setData] = useState<{
    status: string;
    username: string | null;
    authenticated: boolean;
    fetchedAt: string;
    errorMessage?: string;
    repositories: Array<{
      id: number;
      name: string;
      description: string | null;
      language: string | null;
      stargazersCount: number;
      forksCount: number;
      htmlUrl: string;
      isFeatured: boolean;
    }>;
  } | null>(null);

  async function syncNow() {
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/github/sync", { method: "POST" });
      const json = (await res.json()) as {
        ok: boolean;
        data?: typeof data;
      };
      if (json.ok && json.data) {
        setData(json.data);
        onNotify({
          type: "success",
          message: `GitHub sync status: ${json.data.status}.`,
        });
      }
    } finally {
      setSyncing(false);
    }
  }

  useEffect(() => {
    void fetch("/api/github")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: typeof data }) => {
        if (json.ok && json.data) setData(json.data);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            GitHub Intelligence Studio
          </h2>
          <p className="text-xs text-muted">
            Monitor connected GitHub API telemetry, token authentication, and
            synced public repositories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void syncNow()}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas uppercase disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {syncing ? "Refreshing..." : "Refresh GitHub Cache"}
        </button>
      </div>

      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-ink/12 bg-surface p-4">
              <p className="font-mono text-[10px] text-subtle uppercase">Account</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {data.username || "Not Set"}
              </p>
            </div>
            <div className="rounded-xl border border-ink/12 bg-surface p-4">
              <p className="font-mono text-[10px] text-subtle uppercase">API Auth</p>
              <p className="mt-1 font-display text-lg font-bold text-accent">
                {data.authenticated ? "Token Active" : "Public Only"}
              </p>
            </div>
            <div className="rounded-xl border border-ink/12 bg-surface p-4">
              <p className="font-mono text-[10px] text-subtle uppercase">Status</p>
              <p className="mt-1 font-display text-lg font-bold text-ink uppercase">
                {data.status}
              </p>
            </div>
            <div className="rounded-xl border border-ink/12 bg-surface p-4">
              <p className="font-mono text-[10px] text-subtle uppercase">Repos Loaded</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">
                {data.repositories.length}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {data.repositories.map((repo) => (
              <div
                key={repo.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-surface p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FolderGit2 className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span className="font-display text-sm font-bold text-ink">
                      {repo.name}
                    </span>
                    {repo.isFeatured && (
                      <span className="rounded bg-warm/15 px-2 py-0.5 font-mono text-[10px] text-warm">
                        Pinned
                      </span>
                    )}
                    {repo.language && (
                      <span className="font-mono text-[10px] text-subtle">
                        {repo.language}
                      </span>
                    )}
                  </div>
                  {repo.description && (
                    <p className="text-xs text-muted">{repo.description}</p>
                  )}
                </div>

                <a
                  href={repo.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-accent hover:underline"
                >
                  Open Repo ↗
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
