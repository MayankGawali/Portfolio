'use client';

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Star,
  Trash2,
  ExternalLink,
  Pencil,
} from "lucide-react";
import Link from "next/link";
import {
  ConfirmDialog,
  FileUploadButton,
  inputCls,
  labelCls,
  type AdminToast,
} from "@/components/admin/AdminShared";

type MediaDraft = {
  url: string;
  alt: string;
  caption: string;
  kind: "IMAGE" | "VIDEO" | "DIAGRAM";
  sortOrder: number;
};

type ProjectRecord = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  category: string;
  status: "PLANNING" | "IN_PROGRESS" | "PRODUCTION" | "ARCHIVED";
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  techStack: string[];
  problemStatement: string | null;
  solution: string | null;
  technicalArchitecture: string | null;
  engineeringDecisions: string | null;
  challenges: string | null;
  outcomes: string | null;
  caseStudyMarkdown: string | null;
  architectureNodes?: unknown;
  seoTitle?: string | null;
  seoDescription?: string | null;
  scheduledPublishAt?: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  media: Array<{
    id: string;
    url: string;
    alt: string;
    caption: string | null;
    kind: "IMAGE" | "VIDEO" | "DIAGRAM";
    sortOrder: number;
  }>;
};

const EMPTY_FORM = {
  id: "",
  title: "",
  slug: "",
  subtitle: "",
  description: "",
  category: "Full-Stack Web",
  status: "PRODUCTION" as ProjectRecord["status"],
  coverImageUrl: "",
  coverImageAlt: "",
  techStackText: "",
  problemStatement: "",
  solution: "",
  technicalArchitecture: "",
  engineeringDecisions: "",
  challenges: "",
  outcomes: "",
  caseStudyMarkdown: "",
  architectureNodesText: "",
  seoTitle: "",
  seoDescription: "",
  scheduledPublishAt: "",
  liveUrl: "",
  repoUrl: "",
  isFeatured: false,
  isPublished: false,
  sortOrder: 0,
  media: [] as MediaDraft[],
};

export function AdminProjectsPanel({
  onNotify,
  onMutated,
}: {
  onNotify: (toast: AdminToast) => void;
  onMutated: () => void;
}) {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [revisions, setRevisions] = useState<
    Array<{ id: string; title: string; summary: string | null; createdAt: string }>
  >([]);

  async function loadRevisions(projectId: string) {
    const res = await fetch(`/api/admin/projects/${projectId}/revisions`);
    const json = (await res.json()) as {
      ok: boolean;
      data?: Array<{ id: string; title: string; summary: string | null; createdAt: string }>;
    };
    if (json.ok && json.data) setRevisions(json.data);
  }

  async function restoreRevision(projectId: string, revisionId: string) {
    const res = await fetch(`/api/admin/projects/${projectId}/revisions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revisionId }),
    });
    const json = (await res.json()) as { ok: boolean; data?: ProjectRecord; error?: string };
    if (!res.ok || !json.ok || !json.data) {
      onNotify({ type: "error", message: json.error || "Failed to restore revision." });
      return;
    }
    onNotify({ type: "success", message: "Project restored to selected snapshot." });
    startEdit(json.data);
    await loadProjects();
    onMutated();
  }

  async function loadProjects() {
    const res = await fetch("/api/admin/projects");
    const json = (await res.json()) as {
      ok: boolean;
      data?: ProjectRecord[];
    };
    if (json.ok && json.data) setProjects(json.data);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/projects")
      .then((res) => res.json())
      .then((json: { ok: boolean; data?: ProjectRecord[] }) => {
        if (active && json.ok && json.data) setProjects(json.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function startNew() {
    setForm({ ...EMPTY_FORM, sortOrder: projects.length });
    setRevisions([]);
    setEditing(true);
  }

  function startEdit(p: ProjectRecord) {
    setForm({
      id: p.id,
      title: p.title,
      slug: p.slug,
      subtitle: p.subtitle || "",
      description: p.description,
      category: p.category,
      status: p.status,
      coverImageUrl: p.coverImageUrl || "",
      coverImageAlt: p.coverImageAlt || "",
      techStackText: p.techStack.join(", "),
      problemStatement: p.problemStatement || "",
      solution: p.solution || "",
      technicalArchitecture: p.technicalArchitecture || "",
      engineeringDecisions: p.engineeringDecisions || "",
      challenges: p.challenges || "",
      outcomes: p.outcomes || "",
      caseStudyMarkdown: p.caseStudyMarkdown || "",
      architectureNodesText: p.architectureNodes
        ? JSON.stringify(p.architectureNodes, null, 2)
        : "",
      seoTitle: p.seoTitle || "",
      seoDescription: p.seoDescription || "",
      scheduledPublishAt: p.scheduledPublishAt
        ? p.scheduledPublishAt.slice(0, 16)
        : "",
      liveUrl: p.liveUrl || "",
      repoUrl: p.repoUrl || "",
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
      sortOrder: p.sortOrder,
      media: p.media.map((m) => ({
        url: m.url,
        alt: m.alt,
        caption: m.caption || "",
        kind: m.kind,
        sortOrder: m.sortOrder,
      })),
    });
    setEditing(true);
    void loadRevisions(p.id);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      let parsedArchitectureNodes: unknown = undefined;
      if (form.architectureNodesText.trim()) {
        try {
          parsedArchitectureNodes = JSON.parse(form.architectureNodesText);
        } catch {
          onNotify({
            type: "error",
            message: "Architecture Graph JSON is not valid JSON.",
          });
          setSaving(false);
          return;
        }
      }

      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        subtitle: form.subtitle || null,
        description: form.description,
        category: form.category,
        status: form.status,
        coverImageUrl: form.coverImageUrl || null,
        coverImageAlt: form.coverImageAlt || null,
        techStack: form.techStackText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        problemStatement: form.problemStatement || null,
        solution: form.solution || null,
        technicalArchitecture: form.technicalArchitecture || null,
        engineeringDecisions: form.engineeringDecisions || null,
        challenges: form.challenges || null,
        outcomes: form.outcomes || null,
        caseStudyMarkdown: form.caseStudyMarkdown || null,
        architectureNodes: parsedArchitectureNodes ?? null,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
        scheduledPublishAt: form.scheduledPublishAt || null,
        liveUrl: form.liveUrl || null,
        repoUrl: form.repoUrl || null,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
        sortOrder: Number(form.sortOrder) || 0,
        media: form.media.map((m, idx) => ({
          ...m,
          sortOrder: idx,
        })),
      };

      const url = form.id
        ? `/api/admin/projects/${form.id}`
        : "/api/admin/projects";
      const method = form.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        onNotify({
          type: "error",
          message: json.error || "Failed to save project.",
        });
        return;
      }

      onNotify({
        type: "success",
        message: form.id
          ? "Project updated and cache revalidated."
          : "Project created.",
      });
      setEditing(false);
      await loadProjects();
      onMutated();
    } finally {
      setSaving(false);
    }
  }

  async function quickPatch(
    p: ProjectRecord,
    patch: Partial<Pick<ProjectRecord, "isPublished" | "isFeatured" | "sortOrder">>
  ) {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({
        type: "error",
        message: json.error || "Failed to update project.",
      });
      return;
    }
    await loadProjects();
    onMutated();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    setDeleteTarget(null);
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Delete failed." });
      return;
    }
    onNotify({ type: "success", message: "Project deleted." });
    await loadProjects();
    onMutated();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Projects &amp; Case Studies
          </h2>
          <p className="text-xs text-muted">
            Create, feature, reorder, upload galleries, and publish engineering
            case studies.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-mono text-xs font-semibold text-canvas uppercase"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Project</span>
          </button>
        )}
      </div>

      {editing ? (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-ink/15 bg-surface p-6 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-4">
            <h3 className="font-display text-lg font-bold text-ink">
              {form.id ? `Edit: ${form.title}` : "Create New Project"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="font-mono text-xs text-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Project Title *</label>
              <input
                required
                className={inputCls}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>URL Slug (auto if blank)</label>
              <input
                className={inputCls}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="distributed-telemetry-engine"
              />
            </div>
            <div>
              <label className={labelCls}>Subtitle</label>
              <input
                className={inputCls}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <input
                required
                className={inputCls}
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Project Status</label>
              <select
                className={inputCls}
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as ProjectRecord["status"],
                  })
                }
              >
                <option value="PRODUCTION">Production</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="PLANNING">Planning</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Sort Order</label>
              <input
                type="number"
                className={inputCls}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Short Description *</label>
            <textarea
              required
              rows={3}
              className={inputCls}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div>
            <label className={labelCls}>
              Technology Stack (comma-separated)
            </label>
            <input
              className={inputCls}
              value={form.techStackText}
              onChange={(e) =>
                setForm({ ...form, techStackText: e.target.value })
              }
              placeholder="Next.js, TypeScript, PostgreSQL, Prisma, Tailwind CSS"
            />
          </div>

          {/* Cover Image Upload & URL */}
          <div className="rounded-xl border border-ink/10 bg-canvas/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={labelCls}>Cover Image</span>
              <FileUploadButton
                kind="image"
                label="Upload Cover Image"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onUploaded={(asset) =>
                  setForm({
                    ...form,
                    coverImageUrl: asset.publicUrl,
                    coverImageAlt: form.coverImageAlt || asset.originalName,
                  })
                }
                onError={(msg) => onNotify({ type: "error", message: msg })}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                className={inputCls}
                placeholder="Cover Image URL (/api/media/... or https://...)"
                value={form.coverImageUrl}
                onChange={(e) =>
                  setForm({ ...form, coverImageUrl: e.target.value })
                }
              />
              <input
                className={inputCls}
                placeholder="Accessible Cover Alt Text"
                value={form.coverImageAlt}
                onChange={(e) =>
                  setForm({ ...form, coverImageAlt: e.target.value })
                }
              />
            </div>
          </div>

          {/* Gallery Items */}
          <div className="rounded-xl border border-ink/10 bg-canvas/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className={labelCls}>
                Project Gallery ({form.media.length})
              </span>
              <FileUploadButton
                kind="image"
                label="Add Gallery Image"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onUploaded={(asset) =>
                  setForm((prev) => ({
                    ...prev,
                    media: [
                      ...prev.media,
                      {
                        url: asset.publicUrl,
                        alt: asset.originalName,
                        caption: "",
                        kind: "IMAGE",
                        sortOrder: prev.media.length,
                      },
                    ],
                  }))
                }
                onError={(msg) => onNotify({ type: "error", message: msg })}
              />
            </div>
            {form.media.map((m, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-center border-t border-ink/10 pt-3"
              >
                <input
                  className={`${inputCls} sm:col-span-4`}
                  value={m.url}
                  placeholder="URL"
                  onChange={(e) => {
                    const next = [...form.media];
                    next[idx] = { ...m, url: e.target.value };
                    setForm({ ...form, media: next });
                  }}
                />
                <input
                  className={`${inputCls} sm:col-span-3`}
                  value={m.alt}
                  placeholder="Alt text"
                  onChange={(e) => {
                    const next = [...form.media];
                    next[idx] = { ...m, alt: e.target.value };
                    setForm({ ...form, media: next });
                  }}
                />
                <input
                  className={`${inputCls} sm:col-span-4`}
                  value={m.caption}
                  placeholder="Caption"
                  onChange={(e) => {
                    const next = [...form.media];
                    next[idx] = { ...m, caption: e.target.value };
                    setForm({ ...form, media: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      media: form.media.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 flex justify-center text-danger hover:opacity-80"
                  aria-label="Remove gallery item"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Live Demonstration URL</label>
              <input
                className={inputCls}
                placeholder="https://..."
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Source Repository URL</label>
              <input
                className={inputCls}
                placeholder="https://github.com/..."
                value={form.repoUrl}
                onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Problem Statement</label>
              <textarea
                rows={3}
                className={inputCls}
                value={form.problemStatement}
                onChange={(e) =>
                  setForm({ ...form, problemStatement: e.target.value })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Solution</label>
              <textarea
                rows={3}
                className={inputCls}
                value={form.solution}
                onChange={(e) => setForm({ ...form, solution: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Technical Architecture</label>
              <textarea
                rows={3}
                className={inputCls}
                value={form.technicalArchitecture}
                onChange={(e) =>
                  setForm({ ...form, technicalArchitecture: e.target.value })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Engineering Decisions</label>
              <textarea
                rows={3}
                className={inputCls}
                value={form.engineeringDecisions}
                onChange={(e) =>
                  setForm({ ...form, engineeringDecisions: e.target.value })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Challenges</label>
              <textarea
                rows={3}
                className={inputCls}
                value={form.challenges}
                onChange={(e) =>
                  setForm({ ...form, challenges: e.target.value })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Actual Outcomes</label>
              <textarea
                rows={3}
                className={inputCls}
                value={form.outcomes}
                onChange={(e) => setForm({ ...form, outcomes: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Detailed Case Study Narrative</label>
            <textarea
              rows={5}
              className={inputCls}
              value={form.caseStudyMarkdown}
              onChange={(e) =>
                setForm({ ...form, caseStudyMarkdown: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-ink/10 bg-canvas/70 p-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Project SEO Title</label>
              <input
                className={inputCls}
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                placeholder="Optional custom search title"
              />
            </div>
            <div>
              <label className={labelCls}>Scheduled Publish Date (Optional)</label>
              <input
                type="datetime-local"
                className={inputCls}
                value={form.scheduledPublishAt}
                onChange={(e) =>
                  setForm({ ...form, scheduledPublishAt: e.target.value })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Project SEO Description</label>
              <input
                className={inputCls}
                value={form.seoDescription}
                onChange={(e) =>
                  setForm({ ...form, seoDescription: e.target.value })
                }
                placeholder="Concise search meta summary"
              />
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className={labelCls}>
                  Interactive Architecture Nodes (JSON)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      architectureNodesText: JSON.stringify(
                        {
                          nodes: [
                            {
                              id: "web-ui",
                              label: "Client Interface",
                              layer: "Frontend",
                              role: "Describe UI rendering and client state.",
                              stack: ["Next.js", "TypeScript"],
                            },
                            {
                              id: "api-core",
                              label: "API Service Layer",
                              layer: "Backend API",
                              role: "Describe validation, auth, and endpoints.",
                              stack: ["REST", "Zod"],
                            },
                          ],
                        },
                        null,
                        2
                      ),
                    })
                  }
                  className="font-mono text-[10px] text-accent hover:underline"
                >
                  Insert Starter Structure
                </button>
              </div>
              <textarea
                rows={4}
                className={`${inputCls} font-mono text-xs`}
                value={form.architectureNodesText}
                onChange={(e) =>
                  setForm({ ...form, architectureNodesText: e.target.value })
                }
                placeholder='Optional {"nodes": [{"id": "ui", "label": "...", "layer": "Frontend", "role": "..."}]}'
              />
            </div>
          </div>

          {form.id && revisions.length > 0 && (
            <div className="rounded-xl border border-ink/10 bg-canvas/60 p-4 space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                Revision History ({revisions.length} snapshots)
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-ink/8 bg-surface px-3 py-2 font-mono text-[11px]"
                  >
                    <span className="text-muted">
                      {rev.title} ·{" "}
                      {new Date(rev.createdAt).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => void restoreRevision(form.id, rev.id)}
                      className="text-accent hover:underline"
                    >
                      Restore Snapshot
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) =>
                  setForm({ ...form, isPublished: e.target.checked })
                }
              />
              <span>Publish publicly</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm({ ...form, isFeatured: e.target.checked })
                }
              />
              <span>Feature on homepage</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-ink/10 pt-4">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-ink/15 px-4 py-2.5 font-mono text-xs text-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-accent px-5 py-2.5 font-mono text-xs font-semibold text-canvas uppercase disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Project"}
            </button>
          </div>
        </form>
      ) : loading ? (
        <div className="rounded-2xl border border-ink/10 bg-surface p-8 text-center font-mono text-xs text-subtle">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 text-center space-y-3">
          <p className="text-sm text-muted">
            No projects created yet. Click &ldquo;New Project&rdquo; to add your
            first build or case study.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/12 bg-surface p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-accent">
                    #{p.sortOrder} · {p.category}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${
                      p.isPublished
                        ? "bg-success/15 text-success"
                        : "bg-panel text-subtle"
                    }`}
                  >
                    {p.isPublished ? "Published" : "Draft"}
                  </span>
                  {p.isFeatured && (
                    <span className="rounded-full bg-warm/15 px-2 py-0.5 font-mono text-[10px] text-warm uppercase">
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-ink truncate">
                  {p.title}
                </h3>
                <p className="text-xs text-muted line-clamp-1">{p.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  title="Move up"
                  onClick={() =>
                    void quickPatch(p, {
                      sortOrder: Math.max(0, p.sortOrder - 1),
                    })
                  }
                  className="rounded-lg border border-ink/12 p-2 text-muted hover:text-ink"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="Move down"
                  onClick={() =>
                    void quickPatch(p, { sortOrder: p.sortOrder + 1 })
                  }
                  className="rounded-lg border border-ink/12 p-2 text-muted hover:text-ink"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title={p.isFeatured ? "Unfeature" : "Feature"}
                  onClick={() =>
                    void quickPatch(p, { isFeatured: !p.isFeatured })
                  }
                  className={`rounded-lg border p-2 ${
                    p.isFeatured
                      ? "border-warm/40 bg-warm/10 text-warm"
                      : "border-ink/12 text-muted hover:text-ink"
                  }`}
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title={p.isPublished ? "Unpublish" : "Publish"}
                  onClick={() =>
                    void quickPatch(p, { isPublished: !p.isPublished })
                  }
                  className="rounded-lg border border-ink/12 p-2 text-muted hover:text-accent"
                >
                  {p.isPublished ? (
                    <Eye className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
                {p.isPublished && (
                  <Link
                    href={`/projects/${p.slug}`}
                    target="_blank"
                    title="Preview live page"
                    className="rounded-lg border border-ink/12 p-2 text-muted hover:text-accent"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  title="Edit project"
                  onClick={() => startEdit(p)}
                  className="rounded-lg border border-ink/12 px-3 py-2 font-mono text-xs text-ink hover:border-accent/50"
                >
                  <Pencil className="h-3.5 w-3.5 inline mr-1" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  title="Delete project"
                  onClick={() => setDeleteTarget(p)}
                  className="rounded-lg border border-danger/30 p-2 text-danger hover:bg-danger/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This cannot be undone.`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
