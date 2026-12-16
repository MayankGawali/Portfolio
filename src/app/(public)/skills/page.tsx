import type { Metadata } from "next";
import { Suspense } from "react";
import { EngineeringSandbox } from "@/components/portfolio/EngineeringSandbox";
import { ExpertiseSection } from "@/components/portfolio/ExpertiseSection";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import { getFallbackSettings } from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Full-stack technical expertise organized across frontend, backend, languages, databases, APIs, cloud DevOps, AI automation, and UI/UX.",
};

async function SkillsPageContent() {
  const data = await getPublicPortfolioData();
  const settings = getFallbackSettings(data.settings);

  return (
    <>
      <PageIntroBanner
        index="03"
        eyebrow="TECHNICAL MATRIX"
        title="Technical Expertise"
        description="Organized across frontend engineering, backend systems, databases, APIs, cloud DevOps, AI automation, and creative UI/UX."
        breadcrumbLabel="Skills"
      />
      <ExpertiseSection
        categories={data.skillCategories}
        showProficiency={settings.showProficiency}
        hideHeader
      />
      <EngineeringSandbox />
    </>
  );
}

export default function SkillsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading Technical Matrix...
        </div>
      }
    >
      <SkillsPageContent />
    </Suspense>
  );
}
