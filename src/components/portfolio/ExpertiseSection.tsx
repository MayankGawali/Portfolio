'use client';

import { useState } from "react";
import { motion } from "motion/react";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { RenderIcon } from "@/components/portfolio/IconMapper";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import { cn } from "@/lib/utils";

export type SkillCategoryData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  skills: Array<{
    id: string;
    name: string;
    iconKey: string;
    summary: string | null;
    proficiency: number | null;
  }>;
};

export function ExpertiseSection({
  categories,
  showProficiency,
  hideHeader = false,
}: {
  categories: SkillCategoryData[];
  showProficiency: boolean;
  hideHeader?: boolean;
}) {
  const [activeSlug, setActiveSlug] = useState<string>("all");

  const visibleCategories =
    activeSlug === "all"
      ? categories
      : categories.filter((c) => c.slug === activeSlug);

  return (
    <section
      id="expertise"
      className={hideHeader ? "py-14 sm:py-20" : "py-20 sm:py-28 hairline-t"}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!hideHeader && (
          <SectionHeader
            index="02"
            eyebrow="TECHNICAL MATRIX"
            title="Technical Expertise"
            description="Structured across frontend interfaces, backend systems, data persistence, cloud operations, and creative development."
          />
        )}

        {/* Interactive Domain Filter Pills */}
        {categories.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter technical expertise by domain"
            className="mb-10 flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSlug === "all"}
              onClick={() => setActiveSlug("all")}
              className={cn(
                "rounded-full border px-4 py-2 font-mono text-xs transition-colors",
                activeSlug === "all"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-ink/12 bg-surface text-muted hover:border-ink/25 hover:text-ink"
              )}
            >
              All Domains ({categories.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeSlug === cat.slug}
                onClick={() => setActiveSlug(cat.slug)}
                className={cn(
                  "rounded-full border px-4 py-2 font-mono text-xs transition-colors",
                  activeSlug === cat.slug
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-ink/12 bg-surface text-muted hover:border-ink/25 hover:text-ink"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {visibleCategories.length === 0 ? (
          <div className="rounded-2xl border border-ink/10 bg-surface/60 p-10 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-subtle">
              No published skill domains configured yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visibleCategories.map((category, idx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0.95, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.18) }}
              >
                <SpotlightCard
                  spotlightColor="#38e8c6"
                  intensity={0.14}
                  borderGlow={0.35}
                  className="h-full rounded-2xl border border-ink/10 bg-surface/85 p-6 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-ink/8 pb-4">
                    <div>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
                        Domain {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-1 font-display text-xl font-semibold text-ink">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="mt-1 text-xs sm:text-sm text-muted">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <span className="rounded-md border border-ink/10 bg-panel px-2.5 py-1 font-mono text-[11px] text-subtle">
                      {category.skills.length}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {category.skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="group rounded-xl border border-ink/8 bg-canvas/70 p-3.5 transition-colors hover:border-accent/40"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-surface text-accent transition-transform group-hover:scale-105">
                            <RenderIcon
                              iconKey={skill.iconKey}
                              className="h-4 w-4"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">
                              {skill.name}
                            </p>
                            {skill.summary && (
                              <p className="truncate text-xs text-subtle">
                                {skill.summary}
                              </p>
                            )}
                          </div>
                        </div>

                        {showProficiency &&
                          typeof skill.proficiency === "number" && (
                            <div className="mt-3">
                              <div className="mb-1 flex justify-between font-mono text-[10px] text-subtle">
                                <span>Configured level</span>
                                <span>{skill.proficiency}%</span>
                              </div>
                              <div className="h-1 w-full overflow-hidden rounded-full bg-ink/10">
                                <div
                                  className="h-full rounded-full bg-accent"
                                  style={{ width: `${skill.proficiency}%` }}
                                />
                              </div>
                            </div>
                          )}
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
