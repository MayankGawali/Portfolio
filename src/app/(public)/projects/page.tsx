import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectExplorerBar } from "@/components/ai/ProjectExplorerBar";
import { GitHubSection } from "@/components/portfolio/GitHubSection";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  getFallbackSettings,
  serializeProjects,
} from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Featured software engineering projects, system architectures, interactive case studies, and live GitHub repositories.",
};

async function ProjectsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ explore?: string }>;
}) {
  const [data, resolvedSearch] = await Promise.all([
    getPublicPortfolioData(),
    searchParams,
  ]);
  const settings = getFallbackSettings(data.settings);
  const projects = serializeProjects(data.projects);

  return (
    <>
      <PageIntroBanner
        index="02"
        eyebrow="SELECTED WORK"
        title="Featured Projects"
        description="Production builds, technical architectures, expandable case studies, and live GitHub source telemetry."
        breadcrumbLabel="Projects"
      />
      <ProjectExplorerBar initialQuery={resolvedSearch?.explore} />
      <ProjectsSection projects={projects} hideHeader />
      <GitHubSection configuredUsername={settings.githubUsername} />
    </>
  );
}

export default function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ explore?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading Projects...
        </div>
      }
    >
      <ProjectsPageContent searchParams={searchParams} />
    </Suspense>
  );
}
