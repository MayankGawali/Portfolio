'use client';

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  GitFork,
  RefreshCw,
  Star,
} from "lucide-react";
import { GitHubIcon } from "@/components/portfolio/IconMapper";
import Image from "next/image";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import type { GitHubIntelligence } from "@/lib/github";
import { cn } from "@/lib/utils";

const LEVEL_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-ink/8",
  1: "bg-accent/25",
  2: "bg-accent/45",
  3: "bg-accent/70",
  4: "bg-accent",
};

export function GitHubSection({
  configuredUsername,
}: {
  configuredUsername: string | null;
}) {
  const [data, setData] = useState<GitHubIntelligence | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadGitHub() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/github", { cache: "no-store" });
      const json = (await res.json()) as {
        ok: boolean;
        data?: GitHubIntelligence;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(json.error || "Unable to fetch GitHub intelligence.");
      } else {
        setData(json.data);
      }
    } catch {
      setError("Network error while fetching GitHub intelligence.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/github", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as {
          ok: boolean;
          data?: GitHubIntelligence;
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !json.ok || !json.data) {
          setError(json.error || "Unable to fetch GitHub intelligence.");
        } else {
          setData(json.data);
        }
      })
      .catch(() => {
        if (active) setError("Network error while fetching GitHub intelligence.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [configuredUsername]);

  return (
    <section id="github" className="py-20 sm:py-28 hairline-t">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="06"
          eyebrow="LIVE SOURCE TELEMETRY"
          title="GitHub Intelligence"
          description="Authentic profile metadata, repositories, languages, and optional contribution activity fetched exclusively on the server."
        />

        {loading && (
          <div
            aria-busy="true"
            aria-label="Loading GitHub telemetry"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-4 h-72 animate-pulse rounded-2xl border border-ink/10 bg-surface" />
            <div className="lg:col-span-8 h-72 animate-pulse rounded-2xl border border-ink/10 bg-surface" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-danger/30 bg-surface p-8 text-center">
            <AlertTriangle
              className="mx-auto h-7 w-7 text-danger"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm text-ink">{error}</p>
            <button
              type="button"
              onClick={() => void loadGitHub()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-panel px-4 py-2 font-mono text-xs text-ink"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && data && data.status === "unconfigured" && (
          <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 text-center">
            <GitHubIcon className="mx-auto h-8 w-8 text-accent" />
            <h3 className="mt-4 font-display text-xl font-semibold text-ink">
              GitHub Username Not Configured Yet
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
              Set <code className="font-mono text-ink">GITHUB_USERNAME</code> in
              environment variables or configure it in Admin Studio → Website
              Settings to display authentic repositories and profile telemetry.
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          data &&
          (data.status === "rate_limited" || data.status === "error") && (
            <div className="rounded-2xl border border-warm/30 bg-surface p-8 text-center">
              <AlertTriangle
                className="mx-auto h-7 w-7 text-warm"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                {data.status === "rate_limited"
                  ? "GitHub API Rate Limit Reached"
                  : "GitHub Lookup Unavailable"}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-muted">
                {data.errorMessage}
              </p>
              {data.username && (
                <a
                  href={`https://github.com/${encodeURIComponent(data.username)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-panel px-4 py-2 font-mono text-xs text-accent"
                >
                  <span>View @{data.username} on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

        {!loading && !error && data && data.status === "ready" && data.profile && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Profile Panel */}
              <SpotlightCard
                spotlightColor="#38e8c6"
                intensity={0.14}
                className="lg:col-span-4 rounded-2xl border border-ink/12 bg-surface/90 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-ink/15">
                      <Image
                        src={data.profile.avatarUrl}
                        alt={`${data.profile.login} GitHub avatar`}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-xl font-bold text-ink">
                        {data.profile.name || data.profile.login}
                      </h3>
                      <p className="font-mono text-xs text-accent">
                        @{data.profile.login}
                      </p>
                    </div>
                  </div>

                  {data.profile.bio && (
                    <p className="mt-4 text-sm leading-relaxed text-muted">
                      {data.profile.bio}
                    </p>
                  )}

                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-ink/10 bg-canvas/80 p-3 text-center">
                    <div>
                      <p className="font-display text-lg font-bold text-ink">
                        {data.profile.publicRepos}
                      </p>
                      <p className="font-mono text-[10px] uppercase text-subtle">
                        Repos
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-ink">
                        {data.profile.followers}
                      </p>
                      <p className="font-mono text-[10px] uppercase text-subtle">
                        Followers
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-ink">
                        {data.profile.following}
                      </p>
                      <p className="font-mono text-[10px] uppercase text-subtle">
                        Following
                      </p>
                    </div>
                  </div>

                  {data.languages.length > 0 && (
                    <div className="mt-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle mb-2">
                        Observed Languages
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {data.languages.map((lang) => (
                          <span
                            key={lang.name}
                            className="rounded border border-ink/10 bg-panel px-2.5 py-1 font-mono text-[11px] text-ink/85"
                          >
                            {lang.name} ({lang.count})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <a
                  href={data.profile.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 font-mono text-xs text-accent hover:bg-accent/20"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>Open GitHub Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </SpotlightCard>

              {/* Contribution Calendar or Authentic Notice + Repositories */}
              <div className="lg:col-span-8 space-y-6">
                <div className="rounded-2xl border border-ink/12 bg-surface/85 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                        Contribution Activity
                      </span>
                      <h4 className="font-display text-lg font-semibold text-ink">
                        {data.contributions.available
                          ? `${data.contributions.totalLastYear} contributions in the last year`
                          : "Public REST Mode Active"}
                      </h4>
                    </div>
                    <span className="font-mono text-[10px] text-subtle">
                      {data.authenticated
                        ? "Authenticated GraphQL + REST"
                        : "Unauthenticated Public REST"}
                    </span>
                  </div>

                  {data.contributions.available ? (
                    <div className="overflow-x-auto pb-2">
                      <div className="inline-flex gap-1">
                        {data.contributions.weeks.map((week, wIdx) => (
                          <div key={wIdx} className="flex flex-col gap-1">
                            {week.days.map((day) => (
                              <span
                                key={day.date}
                                title={`${day.date}: ${day.count} contributions`}
                                className={cn(
                                  "h-2.5 w-2.5 rounded-[2px]",
                                  LEVEL_STYLES[day.level]
                                )}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-muted leading-relaxed">
                      Contribution calendar data requires a server-side{" "}
                      <code className="font-mono text-ink">GITHUB_TOKEN</code>{" "}
                      for GitHub GraphQL access. Showing genuine public profile
                      and repository metadata retrieved via REST API.
                    </p>
                  )}
                </div>

                {/* Public Repositories Grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {data.repositories.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between rounded-2xl border border-ink/10 bg-surface/80 p-5 transition-colors hover:border-accent/45"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display text-base font-semibold text-ink group-hover:text-accent transition-colors truncate">
                            {repo.name}
                          </h4>
                          {repo.isFeatured && (
                            <span className="shrink-0 rounded border border-warm/40 bg-warm/10 px-2 py-0.5 font-mono text-[10px] text-warm">
                              Pinned
                            </span>
                          )}
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-muted line-clamp-2">
                          {repo.description || "No repository description provided."}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-3 font-mono text-[11px] text-subtle">
                        <div className="flex items-center gap-3">
                          {repo.language && (
                            <span className="text-ink/80">{repo.language}</span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 text-warm" aria-hidden="true" />
                            {repo.stargazersCount}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="h-3 w-3" aria-hidden="true" />
                            {repo.forksCount}
                          </span>
                        </div>
                        <span>
                          {new Date(repo.updatedAt).toLocaleDateString("en-US", {
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
