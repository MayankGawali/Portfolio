import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight, Code2, Layers } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureExplorer } from "@/components/portfolio/ArchitectureExplorer";
import { getPublicProjectBySlug } from "@/lib/portfolio-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} — Case Study`,
    description: project.description,
    openGraph: {
      title: `${project.title} — Engineering Case Study`,
      description: project.description,
      ...(project.coverImageUrl
        ? { images: [{ url: project.coverImageUrl }] }
        : {}),
    },
  };
}

async function CaseStudyContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const sections = [
    { label: "Problem Statement", body: project.problemStatement },
    { label: "Solution", body: project.solution },
    { label: "Technical Architecture", body: project.technicalArchitecture },
    { label: "Engineering Decisions", body: project.engineeringDecisions },
    { label: "Challenges", body: project.challenges },
    { label: "Actual Outcomes", body: project.outcomes },
  ].filter((s) => Boolean(s.body));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Projects</span>
        </Link>

        <div className="flex items-center gap-2.5">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 font-mono text-xs font-semibold text-canvas uppercase"
            >
              <span>Live Demo</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-ink/15 bg-surface px-4 py-2 font-mono text-xs text-ink"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Repository</span>
            </a>
          )}
        </div>
      </div>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-accent">
          <span>{project.category}</span>
          <span className="text-subtle">{"//"}</span>
          <span>{project.status.replace("_", " ")}</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink">
          {project.title}
        </h1>
        {project.subtitle && (
          <p className="text-lg sm:text-xl text-warm">{project.subtitle}</p>
        )}
        <p className="max-w-3xl text-base sm:text-lg leading-relaxed text-muted">
          {project.description}
        </p>

        {project.techStack.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-ink/12 bg-surface px-3 py-1 font-mono text-xs text-ink"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="overflow-hidden rounded-2xl border border-ink/15 bg-surface">
        <div className="relative aspect-[16/9] w-full bg-panel">
          {project.coverImageUrl ? (
            <Image
              src={project.coverImageUrl}
              alt={project.coverImageAlt || project.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-architectural-grid">
              <Layers className="h-10 w-10 text-accent/60" aria-hidden="true" />
              <span className="mt-3 font-mono text-xs text-subtle">
                {project.title}
              </span>
            </div>
          )}
        </div>
      </div>

      <ArchitectureExplorer
        projectSlug={project.slug}
        projectTitle={project.title}
        technicalArchitecture={project.technicalArchitecture}
        techStack={project.techStack}
        architectureNodes={project.architectureNodes}
      />

      {sections.length > 0 && (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {sections.map((section) => (
            <article
              key={section.label}
              className="rounded-2xl border border-ink/12 bg-surface/80 p-6 sm:p-7 space-y-3"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                {section.label}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-muted whitespace-pre-line">
                {section.body}
              </p>
            </article>
          ))}
        </section>
      )}

      {project.caseStudyMarkdown && (
        <article className="rounded-2xl border border-ink/12 bg-surface/80 p-6 sm:p-8 space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-warm">
            Full Case Study Notes
          </h2>
          <div className="text-sm sm:text-base leading-relaxed text-ink/90 whitespace-pre-line">
            {project.caseStudyMarkdown}
          </div>
        </article>
      )}

      {project.media.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
            Visual Gallery
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {project.media.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-2xl border border-ink/12 bg-surface"
              >
                <div className="relative aspect-[16/10] bg-panel">
                  <Image
                    src={item.url}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                {item.caption && (
                  <figcaption className="px-4 py-3 font-mono text-xs text-muted">
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="bg-canvas pt-28 pb-20 sm:pt-32">
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl px-4 py-20 font-mono text-xs uppercase tracking-[0.2em] text-accent">
            Loading Case Study...
          </div>
        }
      >
        <CaseStudyContent params={params} />
      </Suspense>
    </div>
  );
}
