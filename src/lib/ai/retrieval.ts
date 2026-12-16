import { getGitHubIntelligence } from "@/lib/github";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import {
  type KnowledgeDocument,
  type PortfolioKnowledgeCorpus,
} from "@/lib/ai/retrieval-core";

export {
  detectPromptInjection,
  formatGroundedRetrievalReply,
  searchPortfolioKnowledge,
  type KnowledgeDocKind,
  type KnowledgeDocument,
  type PortfolioKnowledgeCorpus,
  type RankedKnowledgeHit,
} from "@/lib/ai/retrieval-core";

/**
 * Builds an isolated public-only knowledge corpus strictly from published database entities
 * and sanitized GitHub API metadata. Never queries AdminUser, AdminSession, AdminAuditLog,
 * ContactMessage, or unpublished drafts.
 */
export async function buildPublicKnowledgeCorpus(): Promise<PortfolioKnowledgeCorpus> {
  const data = await getPublicPortfolioData();
  const settings = data.settings;
  const about = data.about;
  const developerName = settings?.heroName || "Portfolio Developer";
  const developerRole = settings?.heroRole || "Full-Stack Developer";
  const githubUsername = settings?.githubUsername || null;

  const docs: KnowledgeDocument[] = [];

  if (settings) {
    docs.push({
      id: "identity-settings",
      kind: "identity",
      title: `${settings.heroName} — ${settings.heroRole}`,
      route: "/",
      content: [
        settings.heroBadge,
        settings.heroIntro,
        settings.heroPhilosophy,
        settings.availabilityText,
        settings.contactEmail ? `Contact Email: ${settings.contactEmail}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      tags: ["hero", "identity", "philosophy", "contact", "availability"],
    });
  }

  if (about) {
    docs.push({
      id: "about-profile",
      kind: "about",
      title: `About ${developerName}`,
      route: "/about",
      content: [
        about.headline,
        about.personalIntro,
        about.developerJourney,
        `Technical Interests: ${about.technicalInterests}`,
        `Problem-Solving Philosophy: ${about.problemSolvingPhilosophy}`,
        `Full-Stack Capabilities: ${about.fullStackCapabilities}`,
        `UI/UX Philosophy: ${about.uiUxPhilosophy}`,
        about.engineeringPrinciples.length > 0
          ? `Principles: ${about.engineeringPrinciples.join(" | ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
      tags: ["about", "philosophy", "architecture", "ui", "ux"],
    });
  }

  for (const cat of data.skillCategories) {
    const skillNames = cat.skills.map((s) => s.name);
    docs.push({
      id: `skill-cat-${cat.id}`,
      kind: "skill",
      title: `Skills — ${cat.name}`,
      route: "/skills",
      content: [
        cat.description || "",
        ...cat.skills.map(
          (s) => `${s.name}${s.summary ? `: ${s.summary}` : ""}`
        ),
      ]
        .filter(Boolean)
        .join("\n"),
      tags: [cat.name.toLowerCase(), ...skillNames.map((n) => n.toLowerCase())],
    });
  }

  for (const project of data.projects) {
    docs.push({
      id: `project-${project.id}`,
      kind: "project",
      title: project.title,
      route: `/projects/${project.slug}`,
      content: [
        project.subtitle || "",
        `Category: ${project.category} | Status: ${project.status}`,
        `Summary: ${project.description}`,
        project.techStack.length > 0
          ? `Stack: ${project.techStack.join(", ")}`
          : "",
        project.problemStatement
          ? `Problem: ${project.problemStatement}`
          : "",
        project.solution ? `Solution: ${project.solution}` : "",
        project.technicalArchitecture
          ? `Architecture: ${project.technicalArchitecture}`
          : "",
        project.engineeringDecisions
          ? `Engineering Decisions: ${project.engineeringDecisions}`
          : "",
        project.challenges ? `Challenges: ${project.challenges}` : "",
        project.outcomes ? `Outcomes: ${project.outcomes}` : "",
        project.repoUrl ? `Repository: ${project.repoUrl}` : "",
        project.liveUrl ? `Live URL: ${project.liveUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      tags: [
        project.slug,
        project.category.toLowerCase(),
        ...project.techStack.map((t) => t.toLowerCase()),
      ],
    });
  }

  for (const exp of data.experiences) {
    docs.push({
      id: `exp-${exp.id}`,
      kind: "experience",
      title: `${exp.roleTitle} @ ${exp.organization}`,
      route: "/experience",
      content: [
        exp.summary,
        exp.highlights.join(" | "),
        exp.techUsed.length > 0 ? `Tech: ${exp.techUsed.join(", ")}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      tags: [
        "experience",
        exp.kind.toLowerCase(),
        ...exp.techUsed.map((t) => t.toLowerCase()),
      ],
    });
  }

  for (const edu of data.education) {
    docs.push({
      id: `edu-${edu.id}`,
      kind: "education",
      title: `${edu.degree} — ${edu.institution}`,
      route: "/education",
      content: [edu.fieldOfStudy || "", edu.summary || "", edu.highlights.join(" | ")]
        .filter(Boolean)
        .join("\n"),
      tags: ["education", edu.institution.toLowerCase()],
    });
  }

  for (const cert of data.certifications) {
    docs.push({
      id: `cert-${cert.id}`,
      kind: "certification",
      title: `${cert.title} (${cert.issuer})`,
      route: "/education",
      content: [cert.issuer, cert.summary || ""].filter(Boolean).join("\n"),
      tags: ["certification", cert.issuer.toLowerCase()],
    });
  }

  if (data.resume) {
    docs.push({
      id: `resume-${data.resume.id}`,
      kind: "resume",
      title: data.resume.title,
      route: "/resume",
      content: [
        data.resume.summary || "",
        data.resume.versionLabel ? `Version: ${data.resume.versionLabel}` : "",
        data.resume.skillsSummary.length > 0
          ? `Skills: ${data.resume.skillsSummary.join(", ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
      tags: ["resume", "cv", "pdf"],
    });
  }

  let githubRepoCount = 0;
  if (githubUsername) {
    try {
      const gh = await getGitHubIntelligence(githubUsername);
      if (gh.status === "ready") {
        githubRepoCount = gh.repositories.length;
        for (const repo of gh.repositories.slice(0, 9)) {
          docs.push({
            id: `github-${repo.id}`,
            kind: "github",
            title: `GitHub Repo: ${repo.name}`,
            route: "/projects",
            content: [
              repo.description || "Public GitHub repository.",
              repo.language ? `Primary Language: ${repo.language}` : "",
              repo.topics.length > 0 ? `Topics: ${repo.topics.join(", ")}` : "",
              `Stars: ${repo.stargazersCount} | Forks: ${repo.forksCount}`,
              `URL: ${repo.htmlUrl}`,
            ]
              .filter(Boolean)
              .join("\n"),
            tags: [
              "github",
              repo.name.toLowerCase(),
              ...(repo.language ? [repo.language.toLowerCase()] : []),
              ...repo.topics.map((t) => t.toLowerCase()),
            ],
          });
        }
      }
    } catch {
      // Best effort
    }
  }

  return {
    developerName,
    developerRole,
    githubUsername,
    documents: docs,
    publishedProjectCount: data.projects.length,
    githubRepoCount,
  };
}
