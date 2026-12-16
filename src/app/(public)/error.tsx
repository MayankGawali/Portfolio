'use client';

import { AlertTriangle, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function PublicRouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-36 text-center space-y-6">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-danger/30 bg-surface text-danger">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-display text-3xl font-bold text-ink">
        Unable to Load Page Data
      </h1>
      <p className="text-sm text-muted">
        An unexpected error occurred while rendering this route. You can retry
        or return to the homepage.
      </p>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-mono text-xs font-semibold text-canvas uppercase"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
        <Link
          href="/"
          className="rounded-lg border border-ink/15 bg-surface px-5 py-2.5 font-mono text-xs text-ink"
        >
          Go Home
        </Link>
      </div>
    </section>
  );
}
