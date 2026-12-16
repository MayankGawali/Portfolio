import { z } from "zod";
import { isSafeContactUrl, isSafeHttpUrl } from "@/lib/security";

const safeOptionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .refine((val) => isSafeHttpUrl(val), {
    message: "URL must start with https://, http://, or /",
  });

export const adminLoginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(200),
});

export const adminSetupSchema = z.object({
  email: z.string().trim().email().max(160),
  name: z.string().trim().min(2).max(100),
  password: z
    .string()
    .min(12, "Password must be at least 12 characters")
    .max(200),
  setupToken: z.string().trim().optional(),
});

export const siteSettingsSchema = z.object({
  siteTitle: z.string().trim().min(2).max(140),
  siteTagline: z.string().trim().min(2).max(220),
  heroBadge: z.string().trim().min(2).max(80),
  heroName: z.string().trim().min(2).max(100),
  heroRole: z.string().trim().min(2).max(100),
  heroIntro: z.string().trim().min(10).max(800),
  heroPhilosophy: z.string().trim().min(10).max(800),
  availabilityText: z.string().trim().min(2).max(160),
  availabilityOpen: z.boolean(),
  githubUsername: z.string().trim().max(80).optional().nullable(),
  whatsappUrl: safeOptionalUrl,
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(160)
    .optional()
    .nullable()
    .or(z.literal("")),
  seoTitle: z.string().trim().min(2).max(160),
  seoDescription: z.string().trim().min(10).max(320),
  seoOgImageUrl: safeOptionalUrl,
  canonicalUrl: safeOptionalUrl,
  showProficiency: z.boolean(),
  announcementText: z.string().trim().max(260).optional().nullable(),
  announcementActive: z.boolean().optional(),
  aiEnabled: z.boolean().optional(),
  aiProvider: z.enum(["auto", "openai", "gemini", "anthropic", "retrieval"]).optional(),
  aiModel: z.string().trim().max(100).optional().nullable(),
  aiSystemNotes: z.string().trim().max(2000).optional().nullable(),
  aiDailyBudget: z.number().int().min(1).max(10000).optional(),
  customCursorEnabled: z.boolean().optional(),
});

export const aboutProfileSchema = z.object({
  headline: z.string().trim().min(4).max(240),
  personalIntro: z.string().trim().min(10).max(2000),
  developerJourney: z.string().trim().min(10).max(3000),
  technicalInterests: z.string().trim().min(4).max(1500),
  problemSolvingPhilosophy: z.string().trim().min(10).max(1500),
  fullStackCapabilities: z.string().trim().min(10).max(1500),
  uiUxPhilosophy: z.string().trim().min(10).max(1500),
  engineeringPrinciples: z.array(z.string().trim().min(2).max(220)).max(12),
  portraitUrl: safeOptionalUrl,
  portraitAlt: z.string().trim().max(200).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(240).optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const skillSchema = z.object({
  categoryId: z.string().trim().min(1),
  name: z.string().trim().min(1).max(80),
  iconKey: z.string().trim().min(1).max(40).default("code"),
  summary: z.string().trim().max(200).optional().nullable(),
  proficiency: z.number().int().min(1).max(100).optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const projectMediaInputSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((v) => isSafeHttpUrl(v), "Invalid media URL"),
  alt: z.string().trim().min(1).max(220),
  caption: z.string().trim().max(280).optional().nullable(),
  kind: z.enum(["IMAGE", "VIDEO", "DIAGRAM"]).default("IMAGE"),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  subtitle: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().min(10).max(1500),
  category: z.string().trim().min(2).max(80),
  status: z.enum(["PLANNING", "IN_PROGRESS", "PRODUCTION", "ARCHIVED"]),
  coverImageUrl: safeOptionalUrl,
  coverImageAlt: z.string().trim().max(220).optional().nullable(),
  techStack: z.array(z.string().trim().min(1).max(50)).max(30),
  problemStatement: z.string().trim().max(4000).optional().nullable(),
  solution: z.string().trim().max(4000).optional().nullable(),
  technicalArchitecture: z.string().trim().max(4000).optional().nullable(),
  engineeringDecisions: z.string().trim().max(4000).optional().nullable(),
  challenges: z.string().trim().max(4000).optional().nullable(),
  outcomes: z.string().trim().max(4000).optional().nullable(),
  caseStudyMarkdown: z.string().trim().max(15000).optional().nullable(),
  architectureNodes: z.unknown().optional().nullable(),
  seoTitle: z.string().trim().max(160).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  liveUrl: safeOptionalUrl,
  repoUrl: safeOptionalUrl,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  scheduledPublishAt: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  media: z.array(projectMediaInputSchema).max(20).optional(),
});

export const experienceSchema = z.object({
  kind: z.enum(["EXPERIENCE", "INTERNSHIP", "ACHIEVEMENT"]).default("EXPERIENCE"),
  roleTitle: z.string().trim().min(2).max(140),
  organization: z.string().trim().min(2).max(140),
  location: z.string().trim().max(120).optional().nullable(),
  startDate: z.string().trim().min(4),
  endDate: z.string().trim().optional().nullable(),
  isCurrent: z.boolean().default(false),
  summary: z.string().trim().min(5).max(2000),
  highlights: z.array(z.string().trim().min(1).max(300)).max(15).default([]),
  techUsed: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  url: safeOptionalUrl,
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(false),
});

export const educationSchema = z.object({
  degree: z.string().trim().min(2).max(140),
  fieldOfStudy: z.string().trim().max(140).optional().nullable(),
  institution: z.string().trim().min(2).max(160),
  location: z.string().trim().max(120).optional().nullable(),
  startDate: z.string().trim().min(4),
  endDate: z.string().trim().optional().nullable(),
  isCurrent: z.boolean().default(false),
  summary: z.string().trim().max(2000).optional().nullable(),
  highlights: z.array(z.string().trim().min(1).max(300)).max(15).default([]),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(false),
});

export const certificationSchema = z.object({
  title: z.string().trim().min(2).max(160),
  issuer: z.string().trim().min(2).max(140),
  credentialId: z.string().trim().max(120).optional().nullable(),
  credentialUrl: safeOptionalUrl,
  issuedAt: z.string().trim().optional().nullable(),
  expiresAt: z.string().trim().optional().nullable(),
  summary: z.string().trim().max(1200).optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(false),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  url: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((v) => isSafeContactUrl(v), "Invalid social URL"),
  iconKey: z.string().trim().min(1).max(40).default("globe"),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
  showInHero: z.boolean().default(true),
  showInFooter: z.boolean().default(true),
});

export const resumeSchema = z.object({
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().max(2000).optional().nullable(),
  fileUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((v) => isSafeHttpUrl(v), "Invalid resume file URL"),
  fileName: z.string().trim().min(1).max(180),
  fileSize: z.number().int().min(1).max(20 * 1024 * 1024),
  versionLabel: z.string().trim().max(60).optional().nullable(),
  skillsSummary: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  isPublished: z.boolean().default(false),
});

export const contactSubmissionSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(3, "Please enter a subject").max(160),
  category: z
    .enum(["Engineering Role", "Freelance / Consulting", "Collaboration", "General"])
    .optional(),
  message: z
    .string()
    .trim()
    .min(12, "Please write at least 12 characters")
    .max(4000),
  website: z.string().max(120).optional(), // Honeypot field
});

export const aiConciergeRequestSchema = z.object({
  question: z.string().trim().min(2).max(1200),
  projectSlug: z.string().trim().max(120).optional(),
  roleLens: z
    .enum(["all", "leader", "recruiter", "frontend", "backend", "creative"])
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1200),
      })
    )
    .max(8)
    .optional(),
});

export const aiExploreRequestSchema = z.object({
  query: z.string().trim().min(2).max(600),
});

export const aiContactAssistSchema = z.object({
  roughIdea: z.string().trim().min(6).max(2000),
  senderName: z.string().trim().max(100).optional(),
});

export const portfolioEventSchema = z.object({
  eventType: z.enum([
    "page_view",
    "project_view",
    "repo_click",
    "live_demo_click",
    "resume_download",
    "nova_query",
  ]),
  path: z.string().trim().min(1).max(200),
  target: z.string().trim().max(160).optional(),
});
