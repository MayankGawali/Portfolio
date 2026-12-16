import type { Metadata } from "next";
import { Suspense } from "react";
import { EducationAndCredentialsView } from "@/components/portfolio/DedicatedExperiencePages";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  serializeCertifications,
  serializeEducation,
  serializeExperiences,
} from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Education",
  description:
    "Academic degrees, institutions, verified technical certifications, courses, and honors.",
};

async function EducationPageContent() {
  const data = await getPublicPortfolioData();
  const education = serializeEducation(data.education);
  const certifications = serializeCertifications(data.certifications);
  const achievements = serializeExperiences(data.experiences).filter(
    (e) => e.kind === "ACHIEVEMENT"
  );

  return (
    <>
      <PageIntroBanner
        index="05"
        eyebrow="ACADEMIC & CREDENTIALS"
        title="Education & Certifications"
        description="Verified academic degrees, institutions, technical certifications, and published achievements."
        breadcrumbLabel="Education"
      />
      <EducationAndCredentialsView
        education={education}
        certifications={certifications}
        achievements={achievements}
      />
    </>
  );
}

export default function EducationPage() {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading Education &amp; Certifications...
        </div>
      }
    >
      <EducationPageContent />
    </Suspense>
  );
}
