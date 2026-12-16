import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-canvas bg-architectural-grid flex items-center justify-center px-4 py-20"
    >
      <div className="max-w-lg w-full rounded-3xl border border-ink/15 bg-surface/90 p-8 sm:p-10 text-center space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/40 bg-accent/10 text-accent">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
            404 {"//"} ROUTE NOT FOUND
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Page Outside Architecture
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            The requested route does not exist or has not been published yet.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-mono text-xs font-semibold text-canvas uppercase"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            href="/projects"
            className="rounded-lg border border-ink/15 bg-panel px-5 py-2.5 font-mono text-xs text-ink hover:border-accent/40"
          >
            Browse Projects
          </Link>
        </div>
      </div>
    </main>
  );
}
