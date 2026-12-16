'use client';

import { ArrowUpRight, FolderGit2, Search, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

type MatchResult = {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  description: string;
  techStack: string[];
  repoUrl: string | null;
  liveUrl: string | null;
  reasons: string[];
};

type GitHubMatch = {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  htmlUrl: string;
  homepage: string | null;
  reasons: string[];
};

const QUICK_QUERIES = [
  "Full-stack Next.js and PostgreSQL",
  "Python FastAPI and AI pipelines",
  "Three.js interactive frontend",
  "Testing and CI reliability",
];

export function ProjectExplorerBar({ initialQuery }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    query: string;
    summary: string;
    mode: string;
    matches: MatchResult[];
    githubMatches: GitHubMatch[];
  } | null>(null);

  async function runExplore(qText: string) {
    const clean = qText.trim();
    if (clean.length < 2) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: clean }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: {
          query: string;
          summary: string;
          mode: string;
          matches: MatchResult[];
          githubMatches: GitHubMatch[];
        };
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error || "Unable to search portfolio projects.");
        return;
      }
      setResult(json.data);
    } catch {
      setError("Network error while searching projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initialQuery || initialQuery.trim().length < 2) return;
    let active = true;
    fetch("/api/ai/explore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: initialQuery.trim() }),
    })
      .then((r) => r.json())
      .then(
        (json: {
          ok: boolean;
          data?: {
            query: string;
            summary: string;
            mode: string;
            matches: MatchResult[];
            githubMatches: GitHubMatch[];
          };
        }) => {
          if (active && json.ok && json.data) {
            setResult(json.data);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialQuery]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void runExplore(query);
  }

  return (
    <section className="pt-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-ink/12 bg-surface/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Intelligent Project Explorer
              </span>
              <p className="mt-1 text-sm text-muted">
                Describe an architecture, tech stack, or problem domain to match
                verified portfolio case studies and synced GitHub repositories.
              </p>
            </div>
            {result && (
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setQuery("");
                }}
                className="inline-flex items-center gap-1 rounded-md border border-ink/12 px-2.5 py-1 font-mono text-[11px] text-muted hover:text-ink"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='e.g. "Show projects using FastAPI, PostgreSQL, or AI guardrails"'
                aria-label="Describe the project or technology you want to explore"
                className="w-full rounded-xl border border-ink/15 bg-panel py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || query.trim().length < 2}
              className="rounded-xl bg-accent px-5 py-2.5 font-mono text-xs font-semibold tracking-wider text-canvas uppercase disabled:opacity-40"
            >
              {loading ? "Matching..." : "Match Work"}
            </button>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_QUERIES.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setQuery(q);
                  void runExplore(q);
                }}
                className="rounded-full border border-ink/10 bg-canvas/70 px-3 py-1 font-mono text-[11px] text-muted hover:border-accent/40 hover:text-accent"
              >
                {q}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-xs text-danger" role="alert">
              {error}
            </p>
          )}

          {result && (
            <div className="space-y-4 border-t border-ink/10 pt-4">
              <p className="text-sm text-ink/90">{result.summary}</p>

              {result.matches.length > 0 && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {result.matches.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-accent/25 bg-panel/75 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                            {m.category}
                          </span>
                          <h3 className="font-display text-lg font-bold text-ink">
                            {m.title}
                          </h3>
                        </div>
                        <Link
                          href={`/projects/${m.slug}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-accent hover:underline"
                        >
                          Case Study
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                      <p className="text-xs text-muted line-clamp-2">
                        {m.description}
                      </p>
                      {m.reasons.length > 0 && (
                        <p className="font-mono text-[11px] text-warm">
                          Match: {m.reasons.join(" · ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {result.githubMatches.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                    Matching Synced GitHub Repositories
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {result.githubMatches.map((r) => (
                      <a
                        key={r.id}
                        href={r.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-ink/12 bg-canvas/70 p-3.5 transition-colors hover:border-accent/45 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-ink">
                            <FolderGit2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            {r.name}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-subtle" aria-hidden="true" />
                        </div>
                        {r.description && (
                          <p className="text-xs text-muted line-clamp-2">
                            {r.description}
                          </p>
                        )}
                        {r.reasons.length > 0 && (
                          <p className="font-mono text-[10px] text-accent">
                            {r.reasons.join(" · ")}
                          </p>
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
