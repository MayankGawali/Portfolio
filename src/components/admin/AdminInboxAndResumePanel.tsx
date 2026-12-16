'use client';

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, FileText, Mail, Trash2 } from "lucide-react";
import {
  ConfirmDialog,
  FileUploadButton,
  inputCls,
  labelCls,
  type AdminToast,
} from "@/components/admin/AdminShared";

type ResumeRecord = {
  id: string;
  title: string;
  summary: string | null;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  versionLabel: string | null;
  skillsSummary: string[];
  isPublished: boolean;
  updatedAt: string;
};

type MessageRecord = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";
  emailDelivered: boolean;
  emailError: string | null;
  createdAt: string;
};

export function AdminResumePanel({
  onNotify,
  onMutated,
}: {
  onNotify: (toast: AdminToast) => void;
  onMutated: () => void;
}) {
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [title, setTitle] = useState("Software Engineering Curriculum Vitae");
  const [summary, setSummary] = useState("");
  const [versionLabel, setVersionLabel] = useState("v1.0");
  const [skillsText, setSkillsText] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [publishNow, setPublishNow] = useState(true);

  async function load() {
    const res = await fetch("/api/admin/resume");
    const json = (await res.json()) as {
      ok: boolean;
      data?: ResumeRecord[];
    };
    if (json.ok && json.data) setResumes(json.data);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/resume")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: ResumeRecord[] }) => {
        if (active && json.ok && json.data) setResumes(json.data);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveResume(e: FormEvent) {
    e.preventDefault();
    if (!fileUrl) {
      onNotify({ type: "error", message: "Please upload a PDF file first." });
      return;
    }
    const res = await fetch("/api/admin/resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        summary: summary || null,
        fileUrl,
        fileName,
        fileSize,
        versionLabel: versionLabel || null,
        skillsSummary: skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        isPublished: publishNow,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      onNotify({ type: "error", message: json.error || "Failed to save resume." });
      return;
    }
    setFileUrl("");
    setFileName("");
    setFileSize(0);
    onNotify({ type: "success", message: "Resume saved." });
    await load();
    onMutated();
  }

  async function publishResume(id: string, isPublished: boolean) {
    await fetch("/api/admin/resume", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isPublished }),
    });
    onNotify({
      type: "success",
      message: isPublished ? "Resume published." : "Resume unpublished.",
    });
    await load();
    onMutated();
  }

  async function deleteResume(id: string) {
    await fetch(`/api/admin/resume?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    onNotify({ type: "success", message: "Resume deleted." });
    await load();
    onMutated();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Resume Management
        </h2>
        <p className="text-xs text-muted">
          Upload and publish a validated PDF resume. Public download buttons
          only appear when a resume is published.
        </p>
      </div>

      <form
        onSubmit={saveResume}
        className="rounded-2xl border border-ink/12 bg-surface p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
          <span className="font-mono text-xs uppercase text-accent">
            Upload New Resume PDF
          </span>
          <FileUploadButton
            kind="pdf"
            label="Upload PDF File"
            accept="application/pdf,.pdf"
            onUploaded={(asset) => {
              setFileUrl(asset.publicUrl);
              setFileName(asset.originalName);
              setFileSize(asset.sizeBytes);
              onNotify({
                type: "success",
                message: `Uploaded ${asset.originalName}`,
              });
            }}
            onError={(msg) => onNotify({ type: "error", message: msg })}
          />
        </div>

        {fileUrl && (
          <p className="font-mono text-xs text-success">
            Attached PDF: {fileName} ({Math.round(fileSize / 1024)} KB)
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Resume Title *</label>
            <input
              required
              className={inputCls}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Version Tag</label>
            <input
              className={inputCls}
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Professional Summary</label>
          <textarea
            rows={3}
            className={inputCls}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div>
          <label className={labelCls}>Key Skills Chips (comma-separated)</label>
          <input
            className={inputCls}
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="TypeScript, Next.js, PostgreSQL, Prisma, System Design"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-xs text-ink">
            <input
              type="checkbox"
              checked={publishNow}
              onChange={(e) => setPublishNow(e.target.checked)}
            />
            Set as active published resume
          </label>
          <button
            type="submit"
            className="rounded-lg bg-accent px-5 py-2.5 font-mono text-xs font-semibold text-canvas uppercase"
          >
            Save Resume
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {resumes.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/12 bg-surface p-5"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-accent" aria-hidden="true" />
              <div>
                <p className="font-semibold text-ink">
                  {r.title}{" "}
                  {r.versionLabel && (
                    <span className="ml-2 font-mono text-[10px] text-warm">
                      {r.versionLabel}
                    </span>
                  )}
                </p>
                <p className="font-mono text-xs text-subtle">
                  {r.fileName} · {Math.round(r.fileSize / 1024)} KB
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={r.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-ink/15 px-3 py-1.5 font-mono text-xs text-ink"
              >
                View PDF
              </a>
              <button
                type="button"
                onClick={() => void publishResume(r.id, !r.isPublished)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs ${
                  r.isPublished
                    ? "bg-success/15 text-success"
                    : "border border-ink/15 text-muted"
                }`}
              >
                {r.isPublished ? "Active Published" : "Set Active"}
              </button>
              <button
                type="button"
                onClick={() => void deleteResume(r.id)}
                className="rounded-lg border border-danger/30 p-2 text-danger"
                aria-label="Delete resume"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminInboxPanel({
  onNotify,
  onMutated,
}: {
  onNotify: (toast: AdminToast) => void;
  onMutated: () => void;
}) {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<MessageRecord | null>(null);

  async function load() {
    const res = await fetch("/api/admin/messages");
    const json = (await res.json()) as {
      ok: boolean;
      data?: MessageRecord[];
    };
    if (json.ok && json.data) setMessages(json.data);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/messages")
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: MessageRecord[] }) => {
        if (active && json.ok && json.data) setMessages(json.data);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: MessageRecord["status"]) {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    onNotify({ type: "success", message: `Marked as ${status}.` });
    await load();
    onMutated();
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    await fetch(`/api/admin/messages?id=${encodeURIComponent(deleteTarget.id)}`, {
      method: "DELETE",
    });
    setDeleteTarget(null);
    onNotify({ type: "success", message: "Message deleted." });
    await load();
    onMutated();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">
          Contact Inbox ({messages.length})
        </h2>
        <p className="text-xs text-muted">
          All inquiries submitted via the public contact console, along with
          real Resend email forwarding status.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 text-center font-mono text-xs text-subtle">
          No messages received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article
              key={m.id}
              className="rounded-2xl border border-ink/12 bg-surface p-5 sm:p-6 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold text-ink">
                      {m.subject}
                    </span>
                    <span className="rounded bg-accent/15 px-2 py-0.5 font-mono text-[10px] text-accent">
                      {m.status}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] ${
                        m.emailDelivered
                          ? "bg-success/15 text-success"
                          : "bg-warm/15 text-warm"
                      }`}
                    >
                      {m.emailDelivered ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Email Forwarded
                        </>
                      ) : (
                        <>
                          <Mail className="h-3 w-3" aria-hidden="true" />
                          Inbox Only
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted">
                    From: {m.name} &lt;{m.email}&gt; ·{" "}
                    {new Date(m.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Message status"
                    className="rounded-lg border border-ink/15 bg-canvas px-2.5 py-1.5 font-mono text-xs text-ink"
                    value={m.status}
                    onChange={(e) =>
                      void updateStatus(
                        m.id,
                        e.target.value as MessageRecord["status"]
                      )
                    }
                  >
                    <option value="UNREAD">UNREAD</option>
                    <option value="READ">READ</option>
                    <option value="REPLIED">REPLIED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(m)}
                    className="rounded-lg border border-danger/30 p-2 text-danger"
                    aria-label="Delete message"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-ink/90 whitespace-pre-line">
                {m.message}
              </p>

              {m.emailError && (
                <p className="font-mono text-[11px] text-warm">
                  Email forward note: {m.emailError}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Inquiry"
        description={`Delete message from "${deleteTarget?.name}"?`}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
