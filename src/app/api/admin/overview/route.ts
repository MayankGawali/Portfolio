import type { NextRequest } from "next/server";
import { jsonOk, requireAdminApi } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const [
    projectsTotal,
    projectsPublished,
    skillsTotal,
    experiencesTotal,
    educationTotal,
    certificationsTotal,
    unreadMessages,
    totalMessages,
    publishedResume,
    recentLogs,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { isPublished: true } }),
    prisma.skill.count(),
    prisma.experienceEntry.count(),
    prisma.educationEntry.count(),
    prisma.certification.count(),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.contactMessage.count(),
    prisma.resumeAsset.findFirst({ where: { isPublished: true } }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  return jsonOk({
    admin: auth.admin,
    stats: {
      projectsTotal,
      projectsPublished,
      skillsTotal,
      experiencesTotal,
      educationTotal,
      certificationsTotal,
      unreadMessages,
      totalMessages,
      hasPublishedResume: Boolean(publishedResume),
    },
    recentLogs,
  });
}
