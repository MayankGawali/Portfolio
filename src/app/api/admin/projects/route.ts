import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/auth";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp } from "@/lib/security";
import { slugify } from "@/lib/utils";
import { projectSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      media: { orderBy: { sortOrder: "asc" } },
    },
  });
  return jsonOk(projects);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = projectSchema.parse(body);

    const baseSlug = slugify(parsed.slug || parsed.title);
    if (!baseSlug) {
      return jsonError("Could not generate a valid project slug.", 400);
    }

    const existingSlug = await prisma.project.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const finalSlug = existingSlug
      ? `${baseSlug}-${Date.now().toString(36)}`
      : baseSlug;

    const created = await prisma.project.create({
      data: {
        slug: finalSlug,
        title: parsed.title,
        subtitle: parsed.subtitle || null,
        description: parsed.description,
        category: parsed.category,
        status: parsed.status,
        coverImageUrl: parsed.coverImageUrl || null,
        coverImageAlt: parsed.coverImageAlt || null,
        techStack: parsed.techStack,
        problemStatement: parsed.problemStatement || null,
        solution: parsed.solution || null,
        technicalArchitecture: parsed.technicalArchitecture || null,
        engineeringDecisions: parsed.engineeringDecisions || null,
        challenges: parsed.challenges || null,
        outcomes: parsed.outcomes || null,
        caseStudyMarkdown: parsed.caseStudyMarkdown || null,
        architectureNodes:
          parsed.architectureNodes && typeof parsed.architectureNodes === "object"
            ? (parsed.architectureNodes as object)
            : undefined,
        seoTitle: parsed.seoTitle || null,
        seoDescription: parsed.seoDescription || null,
        scheduledPublishAt: parsed.scheduledPublishAt
          ? new Date(parsed.scheduledPublishAt)
          : null,
        publishedAt: parsed.isPublished ? new Date() : null,
        liveUrl: parsed.liveUrl || null,
        repoUrl: parsed.repoUrl || null,
        isFeatured: parsed.isFeatured,
        isPublished: parsed.isPublished,
        sortOrder: parsed.sortOrder,
        media: parsed.media?.length
          ? {
              create: parsed.media.map((m, idx) => ({
                url: m.url,
                alt: m.alt,
                caption: m.caption || null,
                kind: m.kind,
                sortOrder: m.sortOrder ?? idx,
              })),
            }
          : undefined,
      },
      include: { media: { orderBy: { sortOrder: "asc" } } },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "CREATE_PROJECT",
      entity: "Project",
      entityId: created.id,
      details: { title: created.title, slug: created.slug },
      ipAddress: hashIp(getClientIp(request)),
    });

    revalidatePortfolio();
    return jsonOk(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
