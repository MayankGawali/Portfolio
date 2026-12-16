'use client';

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    step: "01",
    title: "Problem Discovery",
    phase: "Research & Framing",
    summary:
      "Interrogate the underlying user pain point, operational bottlenecks, and business constraints before writing a single line of implementation code.",
    deliverable: "Problem brief, failure-mode inventory & success criteria",
  },
  {
    step: "02",
    title: "Requirement Analysis",
    phase: "Scope & Contracts",
    summary:
      "Translate goals into explicit functional requirements, security boundaries, data invariants, and non-functional latency or accessibility targets.",
    deliverable: "Validated Zod schemas, route contracts & edge-case matrix",
  },
  {
    step: "03",
    title: "Architecture Planning",
    phase: "System Topology",
    summary:
      "Design relational database schemas, indexing strategies, caching boundaries, and clear separation between server secrets and client bundles.",
    deliverable: "PostgreSQL ER model, module graph & threat checklist",
  },
  {
    step: "04",
    title: "UI/UX Design",
    phase: "Spatial & Motion Craft",
    summary:
      "Establish typographic hierarchy, responsive layouts, interactive prototypes, and purposeful motion cues that respect reduced-motion preferences.",
    deliverable: "Tokenized design system, responsive breakpoints & flows",
  },
  {
    step: "05",
    title: "Frontend Development",
    phase: "React & Next.js",
    summary:
      "Compose server-first App Router views paired with lean, accessible client interactions, strict TypeScript types, and zero layout shift.",
    deliverable: "Accessible, responsive UI with keyboard & touch parity",
  },
  {
    step: "06",
    title: "Backend Engineering",
    phase: "Services & Persistence",
    summary:
      "Build transactional database operations, authenticated session guards, rate limiting, and structured error handling with server-side validation.",
    deliverable: "Hardened route handlers, migrations & audit logging",
  },
  {
    step: "07",
    title: "API Integration",
    phase: "External Systems",
    summary:
      "Connect third-party services such as GitHub, object storage, and email delivery behind resilient adapters with caching and honest fallbacks.",
    deliverable: "Rate-limit-aware server adapters & graceful degradation",
  },
  {
    step: "08",
    title: "Testing & Debugging",
    phase: "Verification",
    summary:
      "Verify critical user flows, authorization gates, input validation, and browser responsiveness across desktop and mobile viewports.",
    deliverable: "Type checks, automated tests & end-to-end verification",
  },
  {
    step: "09",
    title: "Performance Optimization",
    phase: "Profiling & Polish",
    summary:
      "Audit bundle weight, dynamically load heavy WebGL/canvas scenes, optimize images and fonts, and eliminate redundant re-renders.",
    deliverable: "Lazy-loaded assets, tuned cache tags & Core Web Vitals",
  },
  {
    step: "10",
    title: "Deployment & Maintenance",
    phase: "Production Operations",
    summary:
      "Ship reproducible builds with documented environment configurations, security headers, health probes, and clean observability.",
    deliverable: "Zero-downtime release readiness & operational runbooks",
  },
] as const;

export function PhilosophySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STAGES[activeIndex] ?? STAGES[0];

  return (
    <section id="philosophy" className="py-20 sm:py-28 hairline-t">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          index="04"
          eyebrow="ENGINEERING PIPELINE"
          title="Development Philosophy"
          description="A ten-stage engineering workflow connecting discovery, architectural rigor, interface craft, and production operations."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Interactive Stage Selector Rail */}
          <div
            role="tablist"
            aria-label="Ten stages of software development"
            className="lg:col-span-7 grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {STAGES.map((stage, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "group flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-all",
                    selected
                      ? "border-accent/60 bg-accent/10 text-ink shadow-[0_0_24px_-8px_rgba(56,232,198,0.35)]"
                      : "border-ink/10 bg-surface/60 text-muted hover:border-ink/25 hover:text-ink"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold",
                        selected ? "text-accent" : "text-subtle"
                      )}
                    >
                      {stage.step}
                    </span>
                    <span className="truncate text-sm font-medium">
                      {stage.title}
                    </span>
                  </div>
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform",
                      selected
                        ? "text-accent translate-x-0.5"
                        : "text-subtle group-hover:translate-x-0.5"
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Active Stage Blueprint Detail */}
          <motion.div
            key={current.step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            role="tabpanel"
            className="lg:col-span-5 rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <span className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                Stage {current.step} {"//"} {current.phase}
              </span>
              <span className="font-mono text-[11px] text-subtle">
                {activeIndex + 1} / {STAGES.length}
              </span>
            </div>

            <h3 className="mt-5 font-display text-2xl font-bold text-ink">
              {current.title}
            </h3>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted">
              {current.summary}
            </p>

            <div className="mt-6 rounded-xl border border-ink/10 bg-canvas/80 p-4">
              <span className="block font-mono text-[10px] tracking-[0.2em] text-warm uppercase">
                Primary Engineering Output
              </span>
              <p className="mt-1.5 text-sm text-ink/90">
                {current.deliverable}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev === 0 ? STAGES.length - 1 : prev - 1
                  )
                }
                className="rounded-lg border border-ink/12 bg-panel px-3.5 py-2 font-mono text-xs text-muted hover:border-ink/30 hover:text-ink"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % STAGES.length)
                }
                className="rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2 font-mono text-xs text-accent hover:bg-accent/20"
              >
                Next Stage →
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
