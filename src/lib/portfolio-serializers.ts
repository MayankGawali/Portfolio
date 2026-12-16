import type { AboutData } from "@/components/portfolio/AboutSection";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from "@/components/portfolio/ExperienceSection";
import type { HeroSocialLink } from "@/components/portfolio/HeroSection";
import type { ProjectItem } from "@/components/portfolio/ProjectsSection";
import type { getPublicPortfolioData } from "@/lib/portfolio-data";

type RawPortfolioData = Awaited<ReturnType<typeof getPublicPortfolioData>>;

export function getFallbackSettings(settings: RawPortfolioData["settings"]) {
  return (
    settings ?? {
      siteTitle: "Your Name — Full-Stack Developer",
      siteTagline: "Systems Architecture & Full-Stack Engineering",
      heroBadge: "AVAILABLE FOR SELECTIVE ENGINEERING",
      heroName: "Your Name",
      heroRole: "Full-Stack Developer",
      heroIntro:
        "I architect and ship complete, resilient web products — uniting clean backend systems, expressive TypeScript interfaces, and thoughtful motion design.",
      heroPhilosophy:
        "Every line of code is a product decision: prioritize clarity over cleverness, measure performance in the browser, and build interfaces that feel effortless under pressure.",
      availabilityText:
        "Open to full-stack product roles & technical collaborations",
      availabilityOpen: true,
      githubUsername: null,
      whatsappUrl: null,
      contactEmail: null,
      seoTitle: "Your Name — Full-Stack Developer",
      seoDescription: "Full-stack developer portfolio.",
      seoOgImageUrl: null,
      canonicalUrl: null,
      showProficiency: false,
      announcementText: null,
      announcementActive: false,
      aiEnabled: true,
      aiProvider: "auto",
      aiModel: null,
      aiSystemNotes: null,
      aiDailyBudget: 120,
      customCursorEnabled: true,
    }
  );
}

export function getFallbackAbout(about: RawPortfolioData["about"]): AboutData {
  return (
    about ?? {
      headline:
        "Engineering full-stack software with studio-grade craft and systems discipline.",
      personalIntro:
        "Edit this personal introduction in the Admin Dashboard to share your authentic background and engineering focus.",
      developerJourney:
        "Document your authentic engineering journey via the Admin Dashboard.",
      technicalInterests: "Web architecture, databases, TypeScript, and UI craft.",
      problemSolvingPhilosophy:
        "Start from constraints, design clean domain boundaries, and verify thoroughly.",
      fullStackCapabilities:
        "End-to-end product delivery across PostgreSQL, APIs, and React/Next.js.",
      uiUxPhilosophy:
        "Motion should clarify spatial relationships and respect accessibility.",
      engineeringPrinciples: [],
      portraitUrl: null,
      portraitAlt: null,
      location: null,
    }
  );
}

export function serializeSocialLinks(
  links: RawPortfolioData["socialLinks"]
): HeroSocialLink[] {
  return links.map((s) => ({
    id: s.id,
    platform: s.platform,
    label: s.label,
    url: s.url,
    iconKey: s.iconKey,
  }));
}

export function serializeProjects(
  projects: RawPortfolioData["projects"]
): ProjectItem[] {
  return projects.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    description: p.description,
    category: p.category,
    status: p.status,
    coverImageUrl: p.coverImageUrl,
    coverImageAlt: p.coverImageAlt,
    techStack: p.techStack,
    problemStatement: p.problemStatement,
    solution: p.solution,
    technicalArchitecture: p.technicalArchitecture,
    engineeringDecisions: p.engineeringDecisions,
    challenges: p.challenges,
    outcomes: p.outcomes,
    caseStudyMarkdown: p.caseStudyMarkdown,
    architectureNodes: p.architectureNodes,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
    isFeatured: p.isFeatured,
    media: p.media.map((m) => ({
      id: m.id,
      url: m.url,
      alt: m.alt,
      caption: m.caption,
      kind: m.kind,
    })),
  }));
}

export function serializeExperiences(
  experiences: RawPortfolioData["experiences"]
): ExperienceItem[] {
  return experiences.map((e) => ({
    id: e.id,
    kind: e.kind,
    roleTitle: e.roleTitle,
    organization: e.organization,
    location: e.location,
    startDate: e.startDate.toISOString(),
    endDate: e.endDate ? e.endDate.toISOString() : null,
    isCurrent: e.isCurrent,
    summary: e.summary,
    highlights: e.highlights,
    techUsed: e.techUsed,
    url: e.url,
  }));
}

export function serializeEducation(
  education: RawPortfolioData["education"]
): EducationItem[] {
  return education.map((ed) => ({
    id: ed.id,
    degree: ed.degree,
    fieldOfStudy: ed.fieldOfStudy,
    institution: ed.institution,
    location: ed.location,
    startDate: ed.startDate.toISOString(),
    endDate: ed.endDate ? ed.endDate.toISOString() : null,
    isCurrent: ed.isCurrent,
    summary: ed.summary,
    highlights: ed.highlights,
  }));
}

export function serializeCertifications(
  certs: RawPortfolioData["certifications"]
): CertificationItem[] {
  return certs.map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    issuedAt: c.issuedAt ? c.issuedAt.toISOString() : null,
    expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
    summary: c.summary,
  }));
}
