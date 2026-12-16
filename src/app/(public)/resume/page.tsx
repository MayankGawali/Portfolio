import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { ResumeSection } from "@/components/portfolio/ResumeSection";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  serializeCertifications,
  serializeEducation,
  serializeExperiences,
} from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Curriculum Vitae preview, synchronized skills, experience, education, certifications, and downloadable PDF.",
};

async function ResumePageContent() {
  const data = await getPublicPortfolioData();
  const experiences = serializeExperiences(data.experiences);
  const education = serializeEducation(data.education);
  const certifications = serializeCertifications(data.certifications);

  return (
    <>
      <PageIntroBanner
        index="06"
        eyebrow="CURRICULUM VITAE"
        title="Resume & Dossier"
        description="Synchronized professional summary, skills, published credentials, inline PDF preview, and verified PDF download."
        breadcrumbLabel="Resume"
      />
      <ResumeSection
        resume={
          data.resume
            ? {
                id: data.resume.id,
                title: data.resume.title,
                summary: data.resume.summary,
                fileUrl: data.resume.fileUrl,
                fileName: data.resume.fileName,
                fileSize: data.resume.fileSize,
                versionLabel: data.resume.versionLabel,
                skillsSummary: data.resume.skillsSummary,
              }
            : null
        }
        experiences={experiences}
        education={education}
        certifications={certifications}
        hideHeader
      />
    </>
  );
}

export default function ResumePage() {
  return (
    <Suspense
      fallback={
        <div className="py-36 text-center font-mono text-xs text-accent">
          Loading Resume Dossier...
        </div>
      }
    >
      <ResumePageContent />
    </Suspense>
  );
}
