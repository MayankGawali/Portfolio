'use client';

import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Layers,
  Mail,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Magnet from "@/components/react-bits/Magnet";
import SpotlightCard from "@/components/react-bits/SpotlightCard";
import { TiltSurface } from "@/components/react-bits/TiltSurface";
import { RenderIcon } from "@/components/portfolio/IconMapper";
import type { AboutData } from "@/components/portfolio/AboutSection";
import type { SkillCategoryData } from "@/components/portfolio/ExpertiseSection";
import type { ProjectItem } from "@/components/portfolio/ProjectsSection";
import type { ExperienceItem } from "@/components/portfolio/ExperienceSection";
import { formatDateRange } from "@/lib/utils";

export function HomePreviews({
  heroName,
  about,
  skillCategories,
  projects,
  experiences,
  educationCount,
  certificationCount,
  hasPublishedResume,
}: {
  heroName: string;
  about: AboutData;
  skillCategories: SkillCategoryData[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  educationCount: number;
  certificationCount: number;
  hasPublishedResume: boolean;
}) {
  const previewCategories = skillCategories.slice(0, 4);
  const featuredProjects = projects.slice(0, 3);
  const recentExperience = experiences.slice(0, 2);

  return (
    <div id="home-overview" className="divide-y divide-ink/10">
      {/* 1. Brief About Preview */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="font-mono text-xs tracking-[0.22em] text-accent uppercase">
                01 {"//"} ABOUT PREVIEW
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                {about.headline}
              </h2>
              <p className="text-base leading-relaxed text-muted line-clamp-4">
                {about.personalIntro}
              </p>

              {about.engineeringPrinciples.length > 0 && (
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-2">
                  {about.engineeringPrinciples.slice(0, 4).map((p, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-ink/10 bg-surface/60 px-3.5 py-3 text-xs text-ink/85"
                    >
                      <span className="font-mono text-accent">
                        0{idx + 1}
                      </span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 font-mono text-xs text-accent hover:bg-accent/20"
                >
                  <span>Read Full Story &amp; Engineering Process</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5" data-cursor="image" data-cursor-label="EXPLORE">
              <SpotlightCard
                spotlightColor="#38e8c6"
                intensity={0.14}
                className="rounded-2xl border border-ink/12 bg-surface/85 p-5 space-y-4"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-ink/10 bg-panel">
                  {about.portraitUrl ? (
                    <Image
                      src={about.portraitUrl}
                      alt={about.portraitAlt || `${heroName} portrait`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-architectural-grid p-6 text-center">
                      <span className="font-display text-3xl font-bold text-accent">
                        {heroName
                          .split(/\s+/)
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase() || "")
                          .join("") || "FS"}
                      </span>
                      <span className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">
                        {about.location || "Full-Stack Studio"}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-muted line-clamp-2">
                  {about.uiUxPhilosophy}
                </p>
              </SpotlightCard>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Selected Skills Preview */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-xs tracking-[0.22em] text-accent uppercase">
                02 {"//"} SELECTED CAPABILITIES
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                Core Technical Stack
              </h2>
            </div>
            <Link
              href="/skills"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent hover:underline"
            >
              <span>Explore All {skillCategories.length} Domains</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {previewCategories.map((cat) => (
              <SpotlightCard
                key={cat.id}
                spotlightColor="#38e8c6"
                intensity={0.12}
                className="rounded-2xl border border-ink/10 bg-surface/80 p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-ink/8 pb-3">
                  <h3 className="font-display text-lg font-semibold text-ink">
                    {cat.name}
                  </h3>
                  <span className="font-mono text-xs text-subtle">
                    {cat.skills.length} skills
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill) => (
                    <span
                      key={skill.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ink/10 bg-canvas px-3 py-1.5 font-mono text-xs text-ink/90"
                    >
                      <RenderIcon
                        iconKey={skill.iconKey}
                        className="h-3.5 w-3.5 text-accent"
                      />
                      <span>{skill.name}</span>
                    </span>
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Projects Preview */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="font-mono text-xs tracking-[0.22em] text-accent uppercase">
                03 {"//"} SELECTED BUILDS
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                Featured Projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent hover:underline"
            >
              <span>View All Projects &amp; GitHub</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {featuredProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-ink/15 bg-surface/50 p-10 text-center space-y-3">
              <FolderGit2
                className="mx-auto h-7 w-7 text-accent"
                aria-hidden="true"
              />
              <h3 className="font-display text-xl font-semibold text-ink">
                Projects Showcase Ready for Publication
              </h3>
              <p className="mx-auto max-w-lg text-sm text-muted">
                No published projects are stored yet. Publish case studies in{" "}
                <Link href="/admin" className="text-accent underline">
                  Admin Studio
                </Link>{" "}
                or visit the dedicated Projects page for live GitHub activity.
              </p>
              <div className="pt-2">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2 font-mono text-xs text-accent"
                >
                  <span>Open Projects &amp; GitHub Page</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {featuredProjects.map((project) => (
                <TiltSurface
                  key={project.id}
                  maxTilt={5}
                  cursorMode="project"
                  cursorLabel="VIEW PROJECT"
                >
                  <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-ink/12 bg-surface/85 transition-colors hover:border-accent/45">
                    <div>
                      <div className="relative aspect-[16/10] w-full bg-panel overflow-hidden">
                        {project.coverImageUrl ? (
                          <Image
                            src={project.coverImageUrl}
                            alt={project.coverImageAlt || project.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-architectural-grid">
                            <Layers
                              className="h-7 w-7 text-accent/60"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                      </div>
                      <div className="p-6 space-y-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent">
                          {project.category}
                        </span>
                        <h3 className="font-display text-xl font-bold text-ink">
                          {project.title}
                        </h3>
                        <p className="text-sm text-muted line-clamp-2">
                          {project.description}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-3 border-t border-ink/8 flex items-center justify-between">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/projects"
                        className="font-mono text-[11px] text-subtle hover:text-ink"
                      >
                        All Projects →
                      </Link>
                    </div>
                  </article>
                </TiltSurface>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Brief Experience & Education Preview */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-ink/12 bg-surface/80 p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  <span>Experience Snapshot</span>
                </div>
                <Link
                  href="/experience"
                  className="font-mono text-xs text-accent hover:underline"
                >
                  Full Timeline →
                </Link>
              </div>

              {recentExperience.length === 0 ? (
                <p className="text-sm text-muted">
                  No published experience roles yet. Manage and publish
                  professional history in Admin Studio.
                </p>
              ) : (
                <div className="space-y-4">
                  {recentExperience.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-ink/10 bg-canvas/70 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-ink">
                          {item.roleTitle}
                        </h3>
                        <span className="font-mono text-[11px] text-subtle">
                          {formatDateRange(
                            item.startDate,
                            item.endDate,
                            item.isCurrent
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-warm">{item.organization}</p>
                      <p className="text-xs text-muted line-clamp-2">
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-ink/12 bg-surface/80 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-warm">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Academic &amp; Credentials</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-ink">
                  Education &amp; Certifications
                </h3>
                <p className="text-sm text-muted">
                  {educationCount + certificationCount > 0
                    ? `${educationCount} published degree entries and ${certificationCount} verified certifications.`
                    : "Published academic records, courses, certifications, and achievements appear on the dedicated Education page."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/education"
                  className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-panel px-4 py-2.5 font-mono text-xs text-ink hover:border-accent/50 hover:text-accent"
                >
                  <span>Education Page</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 font-mono text-xs text-accent hover:bg-accent/20"
                >
                  <span>
                    {hasPublishedResume ? "View & Download Resume" : "Resume Dossier"}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Contact Call-To-Action Band */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-ink/15 bg-surface p-8 sm:p-12 lg:p-14">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-[90px]"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-accent">
                  04 {"//"} COLLABORATION &amp; INQUIRIES
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                  Ready to Build Something Substantial?
                </h2>
                <p className="text-sm sm:text-base text-muted">
                  Send a technical brief, product inquiry, or role conversation
                  via the dedicated Contact Console.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Magnet padding={30} magnetStrength={0.25} maxOffset={10}>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-canvas hover:brightness-110"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Open Contact Page</span>
                  </Link>
                </Magnet>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-lg border border-ink/15 bg-canvas px-5 py-3.5 font-mono text-xs text-ink hover:border-accent/50"
                >
                  <span>Explore Work</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
