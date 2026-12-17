import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntroBanner } from "@/components/portfolio/PageIntroBanner";
import { ResumeSection } from "@/components/portfolio/ResumeSection";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  getFallbackAbout,
  getFallbackSettings,
  serializeCertifications,
  serializeEducation,
  serializeExperiences,
  serializeProjects,
} from "@/lib/portfolio-serializers";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Curriculum Vitae preview, synchronized skills, experience, education, certifications, and downloadable PDF.",
};

async function ResumePageContent() {
  const data = await getPublicPortfolioData();
  const settings = getFallbackSettings(data.settings);
  const about = getFallbackAbout(data.about);
  const experiences = serializeExperiences(data.experiences);
  const education = serializeEducation(data.education);
  const certifications = serializeCertifications(data.certifications);
  const projects = serializeProjects(data.projects);

  const skillGroups = data.skillCategories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    skills: cat.skills.map((s) => s.name),
  }));

  return (
    <>
      <PageIntroBanner
        index="06"
        eyebrow="CURRICULUM VITAE"
        title="Resume & Dossier"
        description="Complete synchronized engineering dossier, verified hackathon and simulation certificates, inline PDF preview, and downloadable CV."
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
        developerName={settings.heroName}
        developerRole={settings.heroRole}
        contactEmail={settings.contactEmail}
        githubUsername={settings.githubUsername}
        aboutHeadline={about.headline}
        skillGroups={skillGroups}
        projects={projects.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          category: p.category,
          techStack: p.techStack,
          description: p.description,
        }))}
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
