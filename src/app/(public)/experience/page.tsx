import type { Metadata } from "next";
import { Suspense } from "react";
import { ExperienceTimelineView } from "@/components/portfolio/DedicatedExperiencePages";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import { serializeExperiences } from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Professional engineering roles, internships, technical contributions, and delivery milestones.",
};

async function ExperiencePageContent() {
  const data = await getPublicPortfolioData();
  const experiences = serializeExperiences(data.experiences);

  return (
    <>
      <PageIntroBanner
        index="04"
        eyebrow="CAREER TIMELINE"
        title="Professional Experience"
        description="Chronological timeline of published engineering roles, internships, responsibilities, and technical contributions."
        breadcrumbLabel="Experience"
      />
      <ExperienceTimelineView entries={experiences} />
    </>
  );
}

export default function ExperiencePage() {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading Experience Timeline...
        </div>
      }
    >
      <ExperiencePageContent />
    </Suspense>
  );
}
