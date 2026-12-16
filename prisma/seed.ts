import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before seeding.");
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      siteTitle: "Your Name — Full-Stack Developer",
      siteTagline: "Systems Architecture, Full-Stack Products & Interactive Web Engineering",
      heroBadge: "AVAILABLE FOR SELECTIVE ENGINEERING",
      heroName: "Your Name",
      heroRole: "Full-Stack Developer",
      heroIntro:
        "I architect and ship complete, resilient web products — uniting clean backend systems, expressive TypeScript interfaces, and thoughtful motion design.",
      heroPhilosophy:
        "Every line of code is a product decision: prioritize clarity over cleverness, measure performance in the browser, and build interfaces that feel effortless under pressure.",
      availabilityText: "Open to full-stack product roles & technical collaborations",
      availabilityOpen: true,
      githubUsername: process.env.GITHUB_USERNAME || "",
      whatsappUrl: "",
      contactEmail: process.env.CONTACT_TO_EMAIL || "",
      seoTitle: "Your Name — Full-Stack Developer & Creative Technologist",
      seoDescription:
        "Full-stack software engineering portfolio featuring production systems, interactive frontend craft, and technical case studies.",
      showProficiency: false,
    },
  });

  await prisma.aboutProfile.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      headline:
        "Engineering full-stack software with studio-grade craft and systems discipline.",
      personalIntro:
        "Edit this personal introduction in the Admin Dashboard to share your authentic background, focus areas, and what motivates your engineering work.",
      developerJourney:
        "Document your authentic path into software engineering here — from early curiosity and foundational systems work to building full-stack applications in production.",
      technicalInterests:
        "Distributed web architectures, type-safe API design, database modeling, real-time interfaces, creative WebGL engineering, and web performance.",
      problemSolvingPhilosophy:
        "Start from constraints and user workflows, isolate complexity behind clear domain boundaries, validate assumptions early, and instrument everything critical.",
      fullStackCapabilities:
        "End-to-end product delivery across relational data modeling, secure authentication, API design, responsive React/Next.js frontends, and automated testing.",
      uiUxPhilosophy:
        "Motion should clarify spatial relationships and reward curiosity without delaying access to content or compromising accessibility.",
      engineeringPrinciples: [
        "Type safety across database, API contracts, and UI state",
        "Zero fabricated telemetry — authentic metrics and transparent fallbacks",
        "Accessibility and keyboard navigation as core architecture",
        "Server-first rendering with disciplined client hydration",
      ],
      portraitUrl: null,
      portraitAlt: "Developer portrait placeholder",
      location: "Configurable Location",
    },
  });

  const categories: Array<{
    name: string;
    slug: string;
    description: string;
    skills: Array<{ name: string; iconKey: string; summary: string }>;
  }> = [
    {
      name: "Frontend Engineering",
      slug: "frontend-engineering",
      description: "Accessible, responsive, motion-crafted browser architectures.",
      skills: [
        { name: "React", iconKey: "atom", summary: "Concurrent UI & hooks architecture" },
        { name: "Next.js App Router", iconKey: "layers", summary: "SSR, streaming & route handlers" },
        { name: "TypeScript", iconKey: "code2", summary: "Strict end-to-end type contracts" },
        { name: "Tailwind CSS", iconKey: "palette", summary: "Tokenized editorial design systems" },
      ],
    },
    {
      name: "Backend Engineering",
      slug: "backend-engineering",
      description: "Resilient APIs, authentication, validation, and background jobs.",
      skills: [
        { name: "Node.js", iconKey: "server", summary: "Runtime services & tooling" },
        { name: "REST & Route Handlers", iconKey: "network", summary: "Structured HTTP contracts" },
        { name: "Authentication & RBAC", iconKey: "shield", summary: "Session security & cryptography" },
      ],
    },
    {
      name: "Programming Languages",
      slug: "programming-languages",
      description: "Core languages applied across application and systems layers.",
      skills: [
        { name: "TypeScript", iconKey: "code", summary: "Primary application language" },
        { name: "JavaScript (ES2024+)", iconKey: "terminal", summary: "Browser & server runtimes" },
        { name: "SQL", iconKey: "database", summary: "Relational querying & schema design" },
      ],
    },
    {
      name: "Databases",
      slug: "databases",
      description: "Relational modeling, indexing, migrations, and query optimization.",
      skills: [
        { name: "PostgreSQL", iconKey: "database", summary: "Transactional relational storage" },
        { name: "Prisma ORM", iconKey: "blocks", summary: "Schema migrations & typed queries" },
      ],
    },
    {
      name: "Frameworks and Libraries",
      slug: "frameworks-and-libraries",
      description: "Production ecosystems for interfaces, validation, and data flow.",
      skills: [
        { name: "Motion for React", iconKey: "sparkles", summary: "Physics & layout choreography" },
        { name: "Zod", iconKey: "checkcircle", summary: "Runtime schema validation" },
        { name: "Three.js / R3F", iconKey: "box", summary: "Selective WebGL scenes" },
      ],
    },
    {
      name: "APIs and Integrations",
      slug: "apis-and-integrations",
      description: "Third-party platforms integrated cleanly behind server boundaries.",
      skills: [
        { name: "GitHub REST / GraphQL", iconKey: "gitbranch", summary: "Live repository telemetry" },
        { name: "Resend Email API", iconKey: "mail", summary: "Transactional delivery & tracking" },
        { name: "Supabase Storage", iconKey: "harddrive", summary: "Validated media & PDF hosting" },
      ],
    },
    {
      name: "Cloud and DevOps",
      slug: "cloud-and-devops",
      description: "Deployment pipelines, observability, and security headers.",
      skills: [
        { name: "Vercel", iconKey: "cloud", summary: "Edge & serverless Next.js hosting" },
        { name: "CI/CD & Testing", iconKey: "workflow", summary: "Automated checks & type verification" },
      ],
    },
    {
      name: "AI and Automation",
      slug: "ai-and-automation",
      description: "Structured workflows, LLM tooling, and developer automation.",
      skills: [
        { name: "Structured LLM Workflows", iconKey: "cpu", summary: "Validated outputs & tool calling" },
        { name: "Workflow Automation", iconKey: "zap", summary: "Deterministic pipelines & webhooks" },
      ],
    },
    {
      name: "UI/UX and Creative Development",
      slug: "ui-ux-and-creative-development",
      description: "Editorial typography, micro-interactions, and WCAG accessibility.",
      skills: [
        { name: "React Bits", iconKey: "wand", summary: "Interactive text & surface physics" },
        { name: "Design Systems", iconKey: "layout", summary: "Visual rhythm & contrast discipline" },
        { name: "WCAG 2.2 Accessibility", iconKey: "eye", summary: "Keyboard, focus & reduced motion" },
      ],
    },
    {
      name: "Tools and Development Environment",
      slug: "tools-and-development-environment",
      description: "Daily engineering workflow, version control, and diagnostics.",
      skills: [
        { name: "Git & GitHub", iconKey: "gitcommit", summary: "Branching, reviews & history" },
        { name: "Playwright & Vitest", iconKey: "flask", summary: "End-to-end & integration verification" },
      ],
    },
  ];

  for (let i = 0; i < categories.length; i++) {
    const cat = categories[i]!;
    const createdCat = await prisma.skillCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sortOrder: i,
        isPublished: true,
      },
    });

    const existingCount = await prisma.skill.count({
      where: { categoryId: createdCat.id },
    });
    if (existingCount === 0) {
      await prisma.skill.createMany({
        data: cat.skills.map((skill, j) => ({
          categoryId: createdCat.id,
          name: skill.name,
          iconKey: skill.iconKey,
          summary: skill.summary,
          proficiency: null,
          sortOrder: j,
          isPublished: true,
        })),
      });
    }
  }

  const existingSocialCount = await prisma.socialLink.count();
  if (existingSocialCount === 0) {
    await prisma.socialLink.createMany({
      data: [
        {
          platform: "GitHub",
          label: "GitHub Profile",
          url: process.env.GITHUB_USERNAME
            ? `https://github.com/${process.env.GITHUB_USERNAME}`
            : "https://github.com",
          iconKey: "github",
          sortOrder: 0,
          isPublished: true,
          showInHero: true,
          showInFooter: true,
        },
        {
          platform: "LinkedIn",
          label: "LinkedIn Profile",
          url: "https://linkedin.com",
          iconKey: "linkedin",
          sortOrder: 1,
          isPublished: true,
          showInHero: true,
          showInFooter: true,
        },
      ],
    });
  }

  console.log("Database seed completed (editable placeholders & 10 skill categories).");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
