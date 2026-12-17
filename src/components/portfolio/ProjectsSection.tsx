'use client';

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Code2,
  Expand,
  FolderGit2,
  GitCompare,
  Layers,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeader } from "@/components/portfolio/SectionHeader";
import { usePortfolioExperience } from "@/lib/experience-context";
import { cn } from "@/lib/utils";

export type ProjectItem = {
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
  liveUrl: string | null;
  repoUrl: string | null;
  isFeatured: boolean;
  media: Array<{
    id: string;
    url: string;
    alt: string;
    caption: string | null;
    kind: string;
  }>;
};

const STATUS_BADGE: Record<ProjectItem["status"], string> = {
  PRODUCTION: "border-accent/40 bg-accent/10 text-accent",
  IN_PROGRESS: "border-warm/40 bg-warm/10 text-warm",
  PLANNING: "border-ink/20 bg-panel text-muted",
  ARCHIVED: "border-ink/15 bg-panel text-subtle",
};

export function ProjectsSection({
  projects,
  hideHeader = false,
}: {
  projects: ProjectItem[];
  hideHeader?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const { compareSlugs, toggleCompareSlug, clearCompare } =
    usePortfolioExperience();

  const categories = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean))
  );

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const matchesCat =
      selectedCategory === "ALL" || p.category === selectedCategory;
    if (!matchesCat) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      p.title,
      p.subtitle || "",
      p.description,
      p.category,
      ...p.techStack,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const compareProjects = projects.filter((p) => compareSlugs.includes(p.slug));
  const flagship = filtered[0] ?? null;
  const secondary = filtered.slice(1);

  useEffect(() => {
    if (!activeProject && !compareModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveProject(null);
        setCompareModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject, compareModalOpen]);

  return (
    <section
      id="projects"
      className={hideHeader ? "py-14 sm:py-20" : "py-20 sm:py-28 hairline-t"}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!hideHeader && (
          <SectionHeader
            index="03"
            eyebrow="SELECTED WORK"
            title="Featured Projects"
            description="Production-grade builds and architectural case studies managed dynamically from the portfolio database."
          />
        )}

        {projects.length > 0 && (
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={cn(
                  "rounded-full border px-4 py-2 font-mono text-xs transition-colors",
                  selectedCategory === "ALL"
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-ink/12 bg-surface text-muted hover:text-ink"
                )}
              >
                All ({projects.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full border px-4 py-2 font-mono text-xs transition-colors",
                    selectedCategory === cat
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-ink/12 bg-surface text-muted hover:text-ink"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-subtle"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by stack or keyword..."
                  aria-label="Filter projects by keyword or technology"
                  className="w-56 rounded-full border border-ink/15 bg-surface pl-8 pr-3.5 py-1.5 text-xs text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
                />
              </label>

              {compareProjects.length > 0 && (
                <div className="inline-flex items-center gap-2 rounded-full border border-accent/45 bg-accent/10 px-3 py-1.5 font-mono text-xs text-accent">
                  <button
                    type="button"
                    disabled={compareProjects.length < 2}
                    onClick={() => setCompareModalOpen(true)}
                    className="inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Compare ({compareProjects.length}/2)</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearCompare}
                    aria-label="Clear selected comparison projects"
                    className="text-muted hover:text-ink"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 sm:p-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-ink/12 bg-panel text-accent">
              <FolderGit2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
              Projects Showcase Ready for Publication
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
              No published projects are stored yet. Sign in to the{" "}
              <Link
                href="/admin"
                className="text-accent underline underline-offset-4 hover:brightness-110"
              >
                Admin Studio Console
              </Link>{" "}
              to create, upload screenshots, and publish real engineering case
              studies.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Flagship Asymmetric Showcase */}
            {flagship && (
              <motion.article
                initial={{ opacity: 0.95, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45 }}
                data-cursor="project"
                data-cursor-label="VIEW PROJECT"
                className="group relative overflow-hidden rounded-3xl border border-ink/15 bg-surface/90 p-5 sm:p-8 lg:p-10"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                        {flagship.isFeatured ? "Flagship Build" : "Featured"}{" "}
                        {"//"} {flagship.category}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                          STATUS_BADGE[flagship.status]
                        )}
                      >
                        {flagship.status.replace("_", " ")}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-ink">
                        {flagship.title}
                      </h3>
                      {flagship.subtitle && (
                        <p className="mt-1.5 text-sm sm:text-base text-warm">
                          {flagship.subtitle}
                        </p>
                      )}
                    </div>

                    <p className="text-sm sm:text-base leading-relaxed text-muted">
                      {flagship.description}
                    </p>

                    {flagship.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {flagship.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-ink/10 bg-canvas/80 px-2.5 py-1 font-mono text-[11px] text-ink/85"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveProject(flagship)}
                        className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-mono text-xs font-semibold text-canvas uppercase hover:brightness-110"
                      >
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect Case Study</span>
                      </button>

                      <Link
                        href={`/projects/${flagship.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-panel px-4 py-2.5 font-mono text-xs text-ink hover:border-accent/50 hover:text-accent"
                      >
                        <span>Full Page</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleCompareSlug(flagship.slug)}
                        aria-pressed={compareSlugs.includes(flagship.slug)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 font-mono text-xs transition-colors",
                          compareSlugs.includes(flagship.slug)
                            ? "border-accent bg-accent/15 text-accent"
                            : "border-ink/12 text-muted hover:text-ink"
                        )}
                      >
                        <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {compareSlugs.includes(flagship.slug)
                            ? "Selected"
                            : "Compare"}
                        </span>
                      </button>

                      {flagship.liveUrl && (
                        <a
                          href={flagship.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-ink/12 px-3.5 py-2.5 font-mono text-xs text-muted hover:text-ink"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}

                      {flagship.repoUrl && (
                        <a
                          href={flagship.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-ink/12 px-3.5 py-2.5 font-mono text-xs text-muted hover:text-ink"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Source</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Device Mockup Frame */}
                  <div className="lg:col-span-6">
                    <div className="overflow-hidden rounded-2xl border border-ink/15 bg-canvas shadow-2xl">
                      <div className="flex items-center gap-1.5 border-b border-ink/10 bg-panel px-4 py-2.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
                        <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
                        <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
                        <span className="ml-3 truncate font-mono text-[10px] text-subtle">
                          {flagship.slug}.case-study
                        </span>
                      </div>
                      <div className="relative aspect-[16/10] w-full bg-panel">
                        {flagship.coverImageUrl ? (
                          <Image
                            src={flagship.coverImageUrl}
                            alt={
                              flagship.coverImageAlt ||
                              `${flagship.title} preview`
                            }
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-architectural-grid p-6 text-center">
                            <Layers
                              className="h-8 w-8 text-accent/70"
                              aria-hidden="true"
                            />
                            <p className="mt-3 font-mono text-xs text-subtle">
                              {flagship.title}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            )}

            {/* Staggered Secondary Projects */}
            {secondary.length > 0 && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                {secondary.map((project, index) => {
                  const isWide = index % 3 === 2;
                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0.95, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.4, delay: (index % 2) * 0.05 }}
                      className={cn(
                        "card-hover group flex flex-col justify-between overflow-hidden rounded-2xl border border-ink/12 bg-surface/80",
                        isWide ? "md:col-span-12 lg:flex-row" : "md:col-span-6"
                      )}
                    >
                      <div
                        className={cn(
                          "relative overflow-hidden bg-panel",
                          isWide
                            ? "aspect-[16/10] lg:aspect-auto lg:w-5/12 min-h-[240px]"
                            : "aspect-[16/10] w-full"
                        )}
                      >
                        {project.coverImageUrl ? (
                          <Image
                            src={project.coverImageUrl}
                            alt={
                              project.coverImageAlt ||
                              `${project.title} preview`
                            }
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-architectural-grid">
                            <span className="font-mono text-xs uppercase tracking-[0.2em] text-subtle">
                              {project.category}
                            </span>
                          </div>
                        )}
                      </div>

                      <div
                        className={cn(
                          "flex flex-1 flex-col justify-between p-6 sm:p-7",
                          isWide && "lg:w-7/12"
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                              {project.category}
                            </span>
                            <span
                              className={cn(
                                "rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                                STATUS_BADGE[project.status]
                              )}
                            >
                              {project.status.replace("_", " ")}
                            </span>
                          </div>

                          <h3 className="mt-3 font-display text-2xl font-bold text-ink">
                            {project.title}
                          </h3>
                          {project.subtitle && (
                            <p className="mt-1 text-xs sm:text-sm text-warm">
                              {project.subtitle}
                            </p>
                          )}
                          <p className="mt-3 text-sm leading-relaxed text-muted line-clamp-3">
                            {project.description}
                          </p>

                          {project.techStack.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                              {project.techStack.slice(0, 6).map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded border border-ink/10 bg-canvas px-2 py-0.5 font-mono text-[11px] text-muted"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-ink/8 pt-4">
                          <button
                            type="button"
                            onClick={() => setActiveProject(project)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2 font-mono text-xs text-accent hover:bg-accent/20"
                          >
                            <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Case Study</span>
                          </button>

                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-ink/12 px-3 py-2 font-mono text-xs text-ink hover:border-ink/30"
                          >
                            <span>Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => toggleCompareSlug(project.slug)}
                            aria-pressed={compareSlugs.includes(project.slug)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 font-mono text-xs transition-colors",
                              compareSlugs.includes(project.slug)
                                ? "border-accent bg-accent/15 text-accent"
                                : "border-ink/12 text-muted hover:text-ink"
                            )}
                          >
                            <GitCompare className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {compareSlugs.includes(project.slug)
                                ? "Selected"
                                : "Compare"}
                            </span>
                          </button>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-2 font-mono text-xs text-muted hover:text-ink"
                            >
                              <span>Live</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}

                          {project.repoUrl && (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-2 font-mono text-xs text-muted hover:text-ink"
                            >
                              <span>Repo</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expandable Case Study Dialog */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 backdrop-blur-md p-4 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProject(null);
          }}
        >
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-ink/15 bg-surface p-6 sm:p-8 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-5">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
                  {activeProject.category} {"//"} {activeProject.status}
                </span>
                <h3
                  id="case-study-dialog-title"
                  className="mt-1 font-display text-2xl sm:text-3xl font-bold text-ink"
                >
                  {activeProject.title}
                </h3>
                {activeProject.subtitle && (
                  <p className="mt-1 text-sm text-warm">
                    {activeProject.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close case study dialog"
                className="rounded-lg border border-ink/15 bg-panel p-2 text-muted hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {activeProject.coverImageUrl && (
              <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-xl border border-ink/10 bg-panel">
                <Image
                  src={activeProject.coverImageUrl}
                  alt={activeProject.coverImageAlt || activeProject.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 850px"
                  className="object-cover"
                />
              </div>
            )}

            <div className="mt-6 space-y-6 text-sm leading-relaxed text-muted">
              <p className="text-base text-ink/90">
                {activeProject.description}
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activeProject.problemStatement && (
                  <div className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-accent mb-2">
                      Problem Statement
                    </h4>
                    <p className="whitespace-pre-line">
                      {activeProject.problemStatement}
                    </p>
                  </div>
                )}
                {activeProject.solution && (
                  <div className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-accent mb-2">
                      Solution
                    </h4>
                    <p className="whitespace-pre-line">
                      {activeProject.solution}
                    </p>
                  </div>
                )}
                {activeProject.technicalArchitecture && (
                  <div className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2">
                      Technical Architecture
                    </h4>
                    <p className="whitespace-pre-line">
                      {activeProject.technicalArchitecture}
                    </p>
                  </div>
                )}
                {activeProject.engineeringDecisions && (
                  <div className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-warm mb-2">
                      Engineering Decisions
                    </h4>
                    <p className="whitespace-pre-line">
                      {activeProject.engineeringDecisions}
                    </p>
                  </div>
                )}
                {activeProject.challenges && (
                  <div className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-ink mb-2">
                      Challenges
                    </h4>
                    <p className="whitespace-pre-line">
                      {activeProject.challenges}
                    </p>
                  </div>
                )}
                {activeProject.outcomes && (
                  <div className="rounded-xl border border-ink/10 bg-canvas/70 p-4">
                    <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-ink mb-2">
                      Actual Outcomes
                    </h4>
                    <p className="whitespace-pre-line">
                      {activeProject.outcomes}
                    </p>
                  </div>
                )}
              </div>

              {activeProject.caseStudyMarkdown && (
                <div className="rounded-xl border border-ink/10 bg-canvas/70 p-5">
                  <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-accent mb-3">
                    Detailed Case Study
                  </h4>
                  <div className="whitespace-pre-line text-ink/85">
                    {activeProject.caseStudyMarkdown}
                  </div>
                </div>
              )}

              {activeProject.media.length > 0 && (
                <div>
                  <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-accent mb-3">
                    Project Gallery
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {activeProject.media.map((item) => (
                      <figure
                        key={item.id}
                        className="overflow-hidden rounded-xl border border-ink/10 bg-panel"
                      >
                        <div className="relative aspect-[16/10]">
                          <Image
                            src={item.url}
                            alt={item.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 400px"
                            className="object-cover"
                          />
                        </div>
                        {item.caption && (
                          <figcaption className="px-3 py-2 font-mono text-[11px] text-subtle">
                            {item.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
              <Link
                href={`/projects/${activeProject.slug}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
              >
                <span>Open standalone case study URL</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-2">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas"
                  >
                    Visit Live Demo
                  </a>
                )}
                {activeProject.repoUrl && (
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-ink/15 bg-panel px-4 py-2 font-mono text-xs text-ink"
                  >
                    Source Repository
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Side-by-Side Architecture Comparison Modal */}
      {compareModalOpen && compareProjects.length === 2 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Project Architecture Comparison"
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 backdrop-blur-md p-4"
          onClick={() => setCompareModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-ink/15 bg-surface p-6 sm:p-8 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
                  Architecture &amp; Stack Comparison
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-ink">
                  {compareProjects[0].title} vs {compareProjects[1].title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label="Close comparison dialog"
                className="rounded-lg border border-ink/15 p-2 text-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {compareProjects.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-2xl border border-ink/12 bg-panel/60 p-5 space-y-4"
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-warm">
                      {cp.category} · {cp.status.replace("_", " ")}
                    </span>
                    <h4 className="mt-1 font-display text-xl font-bold text-ink">
                      {cp.title}
                    </h4>
                    <p className="mt-1 text-xs text-muted">{cp.description}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                      Technology Stack ({cp.techStack.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {cp.techStack.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-ink/10 bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink/85"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {cp.technicalArchitecture && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                        Architecture
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {cp.technicalArchitecture}
                      </p>
                    </div>
                  )}

                  {cp.engineeringDecisions && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
                        Key Engineering Decisions
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {cp.engineeringDecisions}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2 border-t border-ink/10 font-mono text-xs">
                    <Link
                      href={`/projects/${cp.slug}`}
                      onClick={() => setCompareModalOpen(false)}
                      className="text-accent hover:underline"
                    >
                      Open Case Study →
                    </Link>
                    {cp.repoUrl && (
                      <a
                        href={cp.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted hover:text-ink"
                      >
                        GitHub ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
