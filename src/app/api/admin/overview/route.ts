import type { NextRequest } from "next/server";
import { jsonOk, requireAdminApi } from "@/lib/api-utils";
import { getAiServiceStatus } from "@/lib/ai/provider";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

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
    mediaAgg,
    settings,
    aiStatus,
    eventCounts,
    topPaths,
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
    prisma.mediaAsset.aggregate({
      _sum: { sizeBytes: true },
      _count: true,
    }),
    prisma.siteSettings.findUnique({
      where: { id: "singleton" },
      select: {
        githubUsername: true,
        announcementActive: true,
        customCursorEnabled: true,
      },
    }),
    getAiServiceStatus(),
    prisma.portfolioEvent.groupBy({
      by: ["eventType"],
      where: { createdAt: { gte: since30d } },
      _count: { eventType: true },
    }),
    prisma.portfolioEvent.groupBy({
      by: ["path"],
      where: { eventType: "page_view", createdAt: { gte: since30d } },
      _count: { path: true },
      orderBy: { _count: { path: "desc" } },
      take: 6,
    }),
  ]);

  return jsonOk({
    admin: auth.admin,
    stats: {
      projectsTotal,
      projectsPublished,
      projectsDraft: Math.max(0, projectsTotal - projectsPublished),
      skillsTotal,
      experiencesTotal,
      educationTotal,
      certificationsTotal,
      unreadMessages,
      totalMessages,
      hasPublishedResume: Boolean(publishedResume),
      mediaAssetsCount: mediaAgg._count,
      storageBytes: mediaAgg._sum.sizeBytes ?? 0,
      githubUsername: settings?.githubUsername ?? null,
      announcementActive: settings?.announcementActive ?? false,
      customCursorEnabled: settings?.customCursorEnabled ?? true,
    },
    aiStatus,
    analytics: {
      events: eventCounts.map((e) => ({
        eventType: e.eventType,
        count: e._count.eventType,
      })),
      topPaths: topPaths.map((p) => ({
        path: p.path,
        views: p._count.path,
      })),
    },
    recentLogs,
  });
}
