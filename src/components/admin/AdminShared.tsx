'use client';

import { AlertTriangle, CheckCircle2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

export type AdminToast = {
  type: "success" | "error";
  message: string;
};

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: AdminToast | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-3 rounded-xl border px-4 py-3 text-xs shadow-2xl ${
        toast.type === "success"
          ? "border-success/50 bg-surface text-success"
          : "border-danger/50 bg-surface text-danger"
      }`}
    >
      {toast.type === "success" ? (
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-muted hover:text-ink"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-ink/15 bg-surface p-6 shadow-2xl space-y-4">
        <h3
          id="confirm-dialog-title"
          className="font-display text-lg font-bold text-ink"
        >
          {title}
        </h3>
        <p className="text-sm text-muted">{description}</p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-ink/15 bg-panel px-4 py-2 font-mono text-xs text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-danger px-4 py-2 font-mono text-xs font-semibold text-canvas"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FileUploadButton({
  kind,
  label,
  accept,
  onUploaded,
  onError,
}: {
  kind: "image" | "pdf";
  label: string;
  accept: string;
  onUploaded: (asset: {
    publicUrl: string;
    originalName: string;
    sizeBytes: number;
  }) => void;
  onError: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", kind);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { publicUrl: string; originalName: string; sizeBytes: number };
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        onError(json.error || "Upload failed.");
        return;
      }
      onUploaded(json.data);
    } catch {
      onError("Network error while uploading file.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => void handleFileChange(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2 font-mono text-xs text-accent hover:bg-accent/20 disabled:opacity-60"
      >
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{uploading ? "Uploading..." : label}</span>
      </button>
    </>
  );
}

export const inputCls =
  "w-full rounded-xl border border-ink/15 bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none";
export const labelCls =
  "block font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-1.5";
