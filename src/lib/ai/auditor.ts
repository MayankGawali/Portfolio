import { prisma } from "@/lib/prisma";

export type QualityIssueSeverity = "high" | "medium" | "low";

export type QualityIssue = {
  id: string;
  severity: QualityIssueSeverity;
  entity: string;
  title: string;
  detail: string;
  targetTab: string;
  targetId?: string;
};

export async function runContentQualityAudit(): Promise<{
  checkedAt: string;
  score: number;
  summary: { high: number; medium: number; low: number; total: number };
  issues: QualityIssue[];
}> {
  const [settings, about, projects, mediaAssets, resume, socialLinks, skillsCount] =
    await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
      prisma.aboutProfile.findUnique({ where: { id: "singleton" } }),
      prisma.project.findMany({
        include: { media: true },
        orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
      }),
      prisma.mediaAsset.findMany(),
      prisma.resumeAsset.findFirst({ where: { isPublished: true } }),
      prisma.socialLink.findMany({ where: { isPublished: true } }),
      prisma.skill.count({ where: { isPublished: true } }),
    ]);

  const issues: QualityIssue[] = [];

  if (!settings || settings.heroName === "Your Name") {
    issues.push({
      id: "settings-placeholder-name",
      severity: "high",
      entity: "SiteSettings",
      title: "Hero name is still a template placeholder",
      detail:
        "Configure your real developer name in Hero, Identity & SEO settings so metadata and structured data are accurate.",
      targetTab: "settings",
    });
  }

  if (settings && settings.seoDescription.length < 60) {
    issues.push({
      id: "settings-short-seo",
      severity: "medium",
      entity: "SiteSettings",
      title: "SEO meta description is under 60 characters",
      detail: `Current length is ${settings.seoDescription.length} characters. Recommended range is 110–158 characters.`,
      targetTab: "settings",
    });
  }

  if (about && !about.portraitUrl) {
    issues.push({
      id: "about-missing-portrait",
      severity: "medium",
      entity: "AboutProfile",
      title: "About portrait image is not configured",
      detail:
        "The About section and Home preview currently render the monogram placeholder.",
      targetTab: "about",
    });
  }

  if (about && about.portraitUrl && !about.portraitAlt?.trim()) {
    issues.push({
      id: "about-missing-alt",
      severity: "high",
      entity: "AboutProfile",
      title: "About portrait is missing descriptive alt text",
      detail: "Add meaningful alt text in About & Portrait for WCAG 2.2 AA compliance.",
      targetTab: "about",
    });
  }

  const publishedProjects = projects.filter((p) => p.isPublished);
  if (publishedProjects.length === 0) {
    issues.push({
      id: "projects-none-published",
      severity: "high",
      entity: "Project",
      title: "No published projects in portfolio database",
      detail:
        "Publish at least one project (or create drafts in Projects Studio) so featured project case studies and AI project search work cleanly.",
      targetTab: "projects",
    });
  }

  for (const p of projects) {
    if (!p.isPublished) {
      issues.push({
        id: `project-draft-${p.id}`,
        severity: "low",
        entity: "Project",
        title: `Draft project pending review: "${p.title}"`,
        detail:
          "This project exists in the database as an unpublished draft. Review and publish when ready.",
        targetTab: "projects",
        targetId: p.id,
      });
    }
    if (p.coverImageUrl && !p.coverImageAlt?.trim()) {
      issues.push({
        id: `project-alt-${p.id}`,
        severity: "high",
        entity: "Project",
        title: `Project "${p.title}" cover image lacks alt text`,
        detail: "Provide descriptive alt text for screen readers and SEO.",
        targetTab: "projects",
        targetId: p.id,
      });
    }
    if (!p.problemStatement || !p.technicalArchitecture || !p.outcomes) {
      const missingFields = [
        !p.problemStatement ? "Problem Statement" : null,
        !p.technicalArchitecture ? "Technical Architecture" : null,
        !p.outcomes ? "Actual Outcomes" : null,
      ].filter(Boolean);
      issues.push({
        id: `project-case-study-${p.id}`,
        severity: "medium",
        entity: "Project",
        title: `Incomplete case study fields on "${p.title}"`,
        detail: `Missing: ${missingFields.join(", ")}. Complete these in Projects Studio (or draft with AI Copilot).`,
        targetTab: "projects",
        targetId: p.id,
      });
    }
    if (!p.repoUrl && !p.liveUrl) {
      issues.push({
        id: `project-links-${p.id}`,
        severity: "medium",
        entity: "Project",
        title: `Project "${p.title}" has neither a repository nor live demo URL`,
        detail: "Add at least one verifiable reference URL where applicable.",
        targetTab: "projects",
        targetId: p.id,
      });
    }
    for (const media of p.media) {
      if (!media.alt.trim()) {
        issues.push({
          id: `media-alt-${media.id}`,
          severity: "high",
          entity: "ProjectMedia",
          title: `Gallery item in "${p.title}" is missing alt text`,
          detail: "All gallery visuals require non-empty accessibility descriptions.",
          targetTab: "projects",
          targetId: p.id,
        });
      }
    }
  }

  const assetsMissingAlt = mediaAssets.filter((m) => !m.altText?.trim());
  if (assetsMissingAlt.length > 0) {
    issues.push({
      id: "media-library-missing-alt",
      severity: "low",
      entity: "MediaAsset",
      title: `${assetsMissingAlt.length} media library asset(s) lack default alt text`,
      detail: "Add reusable alt text descriptions inside the Media Asset Manager.",
      targetTab: "media",
    });
  }

  if (!resume) {
    issues.push({
      id: "resume-missing-pdf",
      severity: "medium",
      entity: "ResumeAsset",
      title: "No published PDF resume configured",
      detail: "Upload and publish your PDF resume in Admin Studio → Resume PDF.",
      targetTab: "resume",
    });
  }

  if (socialLinks.length === 0) {
    issues.push({
      id: "social-links-empty",
      severity: "medium",
      entity: "SocialLink",
      title: "No published social links configured",
      detail: "Publish GitHub and LinkedIn links in Experience & Social.",
      targetTab: "credentials",
    });
  }

  if (skillsCount === 0) {
    issues.push({
      id: "skills-empty",
      severity: "high",
      entity: "Skill",
      title: "No published technical skills found",
      detail: "Add technical categories and skills in Technical Skills.",
      targetTab: "skills",
    });
  }

  const high = issues.filter((i) => i.severity === "high").length;
  const medium = issues.filter((i) => i.severity === "medium").length;
  const low = issues.filter((i) => i.severity === "low").length;
  const score = Math.max(0, Math.min(100, 100 - high * 15 - medium * 6 - low * 2));

  return {
    checkedAt: new Date().toISOString(),
    score,
    summary: { high, medium, low, total: issues.length },
    issues,
  };
}
