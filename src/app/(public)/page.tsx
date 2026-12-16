import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleLensBar } from "@/components/ai/RoleLensBar";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { HomePreviews } from "@/components/portfolio/HomePreviews";
import {
  getPublicPortfolioData,
  getPublicSiteSettings,
} from "@/lib/portfolio-data";
import {
  getFallbackAbout,
  getFallbackSettings,
  serializeExperiences,
  serializeProjects,
  serializeSocialLinks,
} from "@/lib/portfolio-serializers";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const title =
    settings?.seoTitle ||
    settings?.siteTitle ||
    "Your Name — Full-Stack Developer";
  const description =
    settings?.seoDescription ||
    "Full-stack software engineering portfolio featuring production systems, interactive web interfaces, and technical case studies.";
  const canonicalUrl =
    settings?.canonicalUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000";

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      ...(settings?.seoOgImageUrl
        ? { images: [{ url: settings.seoOgImageUrl }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function HomeContent() {
  const data = await getPublicPortfolioData();
  const settings = getFallbackSettings(data.settings);
  const about = getFallbackAbout(data.about);
  const heroSocials = serializeSocialLinks(
    data.socialLinks.filter((s) => s.showInHero)
  );
  const projects = serializeProjects(data.projects);
  const experiences = serializeExperiences(data.experiences);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: settings.heroName,
    jobTitle: settings.heroRole,
    description: settings.seoDescription,
    url:
      settings.canonicalUrl ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000",
    sameAs: data.socialLinks
      .map((s) => s.url)
      .filter((u) => u.startsWith("http")),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection
        heroBadge={settings.heroBadge}
        heroName={settings.heroName}
        heroRole={settings.heroRole}
        heroIntro={settings.heroIntro}
        heroPhilosophy={settings.heroPhilosophy}
        availabilityText={settings.availabilityText}
        availabilityOpen={settings.availabilityOpen}
        socialLinks={heroSocials}
        hasPublishedResume={Boolean(data.resume)}
      />
      <RoleLensBar
        projectCount={projects.length}
        skillCount={data.skillCategories.reduce((sum, c) => sum + c.skills.length, 0)}
        hasPublishedResume={Boolean(data.resume)}
      />
      <HomePreviews
        heroName={settings.heroName}
        about={about}
        skillCategories={data.skillCategories}
        projects={projects}
        experiences={experiences}
        educationCount={data.education.length}
        certificationCount={data.certifications.length}
        hasPublishedResume={Boolean(data.resume)}
      />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Initializing Portfolio...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
