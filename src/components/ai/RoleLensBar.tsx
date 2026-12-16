'use client';

import { ArrowRight, Compass, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  usePortfolioExperience,
  type VisitorRoleLens,
} from "@/lib/experience-context";
import { cn } from "@/lib/utils";

const ROLE_LENSES: Array<{
  id: VisitorRoleLens;
  label: string;
  headline: string;
  primaryCta: { label: string; href: string };
  novaPrompt: string;
}> = [
  {
    id: "all",
    label: "All Views",
    headline: "Complete full-stack overview across architecture, systems, and UI craft.",
    primaryCta: { label: "Explore Projects", href: "/projects" },
    novaPrompt: "Give me an overview of the developer's full-stack strengths and flagship work.",
  },
  {
    id: "leader",
    label: "Engineering Leader",
    headline:
      "Highlighting system architecture, data modeling, API security, and verified engineering trade-offs.",
    primaryCta: { label: "Inspect System Work", href: "/projects" },
    novaPrompt: "Explain the system architecture and engineering trade-offs across the portfolio.",
  },
  {
    id: "recruiter",
    label: "Technical Recruiter",
    headline:
      "Streamlined view of core technical skills, experience timeline, resume availability, and direct contact.",
    primaryCta: { label: "View Resume & Skills", href: "/resume" },
    novaPrompt: "Summarize verified core skills, readiness, and contact channels concisely.",
  },
  {
    id: "frontend",
    label: "Frontend Architect",
    headline:
      "Focused on Next.js App Router, strict TypeScript UI systems, accessibility, and motion timing.",
    primaryCta: { label: "Explore Skills & UI", href: "/skills" },
    novaPrompt: "What frontend frameworks, design systems, and UI patterns are documented?",
  },
  {
    id: "backend",
    label: "Backend Systems",
    headline:
      "Focused on PostgreSQL/Prisma modeling, FastAPI/Express services, auth security, and external integrations.",
    primaryCta: { label: "Inspect Backend Stack", href: "/skills" },
    novaPrompt: "What backend, database, auth, and API integrations are documented?",
  },
  {
    id: "creative",
    label: "Creative Developer",
    headline:
      "Highlighting React Bits interactions, Three.js scenes, physics cursor craft, and spatial storytelling.",
    primaryCta: { label: "About Design Craft", href: "/about" },
    novaPrompt: "How does this portfolio combine Three.js, Motion, and custom cursor ergonomics?",
  },
];

export function RoleLensBar({
  projectCount,
  skillCount,
  hasPublishedResume,
}: {
  projectCount: number;
  skillCount: number;
  hasPublishedResume: boolean;
}) {
  const { roleLens, setRoleLens, openNovaWithQuery } =
    usePortfolioExperience();

  const current =
    ROLE_LENSES.find((item) => item.id === roleLens) ?? ROLE_LENSES[0];

  return (
    <section className="py-8 border-y border-ink/10 bg-surface/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tailor Viewing Lens</span>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Portfolio role lens">
            {ROLE_LENSES.map((lens) => (
              <button
                key={lens.id}
                type="button"
                aria-pressed={roleLens === lens.id}
                onClick={() => setRoleLens(lens.id)}
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
                  roleLens === lens.id
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-ink/12 bg-panel/70 text-muted hover:text-ink"
                )}
              >
                {lens.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-ink/10 bg-canvas/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm text-ink">{current.headline}</p>
            <p className="font-mono text-[11px] text-subtle">
              Verified snapshot: {projectCount} published case stud
              {projectCount === 1 ? "y" : "ies"} · {skillCount} documented skills
              {hasPublishedResume ? " · Published PDF Resume ready" : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href={current.primaryCta.href}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-panel px-3 py-1.5 font-mono text-xs text-ink hover:border-accent/40"
            >
              <span>{current.primaryCta.label}</span>
              <ArrowRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => openNovaWithQuery(current.novaPrompt)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-accent/35 bg-accent/10 px-3 py-1.5 font-mono text-xs text-accent hover:bg-accent/20"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ask NOVA</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
