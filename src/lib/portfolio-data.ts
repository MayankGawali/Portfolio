import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export const PORTFOLIO_CACHE_TAG = "portfolio-content";

export async function getPublicSiteSettings() {
  "use cache";
  cacheTag(PORTFOLIO_CACHE_TAG);
  cacheLife("hours");

  return prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });
}

export async function getPublicNavigationData() {
  "use cache";
  cacheTag(PORTFOLIO_CACHE_TAG);
  cacheLife("hours");

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
    select: {
      heroName: true,
      heroRole: true,
      availabilityOpen: true,
      contactEmail: true,
      announcementText: true,
      announcementActive: true,
      customCursorEnabled: true,
      aiEnabled: true,
    },
  });

  const socialLinks = await prisma.socialLink.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { platform: "asc" }],
  });

  return { settings, socialLinks };
}

export async function getPublicPortfolioData() {
  "use cache";
  cacheTag(PORTFOLIO_CACHE_TAG);
  cacheLife("hours");

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });
  const about = await prisma.aboutProfile.findUnique({
    where: { id: "singleton" },
  });
  const skillCategories = await prisma.skillCategory.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      skills: {
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
    },
  });
  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: [
      { isFeatured: "desc" },
      { sortOrder: "asc" },
      { createdAt: "desc" },
    ],
    include: {
      media: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
  const experiences = await prisma.experienceEntry.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });
  const education = await prisma.educationEntry.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });
  const certifications = await prisma.certification.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { issuedAt: "desc" }],
  });
  const socialLinks = await prisma.socialLink.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { platform: "asc" }],
  });
  const resume = await prisma.resumeAsset.findFirst({
    where: { isPublished: true },
    orderBy: { updatedAt: "desc" },
  });

  return {
    settings,
    about,
    skillCategories: skillCategories.filter((c) => c.skills.length > 0),
    projects,
    experiences,
    education,
    certifications,
    socialLinks,
    resume,
  };
}

export async function getPublicProjectBySlug(slug: string) {
  "use cache";
  cacheTag(PORTFOLIO_CACHE_TAG);
  cacheLife("hours");

  return prisma.project.findFirst({
    where: { slug, isPublished: true },
    include: {
      media: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });
}

export function revalidatePortfolio() {
  revalidateTag(PORTFOLIO_CACHE_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/projects");
  revalidatePath("/skills");
  revalidatePath("/experience");
  revalidatePath("/education");
  revalidatePath("/resume");
  revalidatePath("/contact");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/sitemap.xml");
}
