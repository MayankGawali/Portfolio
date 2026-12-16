import type { Metadata } from "next";
import { Suspense } from "react";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { PhilosophySection } from "@/components/portfolio/PhilosophySection";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  getFallbackAbout,
  getFallbackSettings,
} from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "About",
  description:
    "Engineering background, developer journey, problem-solving philosophy, and ten-stage development workflow.",
};

async function AboutPageContent() {
  const data = await getPublicPortfolioData();
  const settings = getFallbackSettings(data.settings);
  const about = getFallbackAbout(data.about);

  return (
    <>
      <PageIntroBanner
        index="01"
        eyebrow="IDENTITY & CRAFT"
        title="About the Engineer"
        description={about.headline}
        breadcrumbLabel="About"
      />
      <AboutSection about={about} heroName={settings.heroName} hideHeader />
      <PhilosophySection />
    </>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading About Profile...
        </div>
      }
    >
      <AboutPageContent />
    </Suspense>
  );
}
