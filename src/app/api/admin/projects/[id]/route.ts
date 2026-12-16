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

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: { media: { orderBy: { sortOrder: "asc" } } },
  });
  if (!project) return jsonError("Project not found.", 404);
  return jsonOk(project);
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/admin/projects/[id]">
) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return jsonError("Project not found.", 404);

    const body = await request.json();

    // Support partial quick-actions (toggle publish/feature/sortOrder) or full update
    if (
      typeof body.isPublished === "boolean" &&
      Object.keys(body).length <= 3 &&
      !body.title
    ) {
      const updated = await prisma.project.update({
        where: { id },
        data: {
          ...(typeof body.isPublished === "boolean"
            ? {
                isPublished: body.isPublished,
                ...(body.isPublished && !existing.publishedAt
                  ? { publishedAt: new Date() }
                  : {}),
              }
            : {}),
          ...(typeof body.isFeatured === "boolean"
            ? { isFeatured: body.isFeatured }
            : {}),
          ...(typeof body.sortOrder === "number"
            ? { sortOrder: body.sortOrder }
            : {}),
        },
        include: { media: { orderBy: { sortOrder: "asc" } } },
      });
      await recordAuditLog({
        userId: auth.admin.userId,
        action: "PATCH_PROJECT_STATE",
        entity: "Project",
        entityId: id,
        details: body,
        ipAddress: hashIp(getClientIp(request)),
      });
      revalidatePortfolio();
      return jsonOk(updated);
    }

    const parsed = projectSchema.parse(body);
    const nextSlug = parsed.slug ? slugify(parsed.slug) : existing.slug;
    if (!nextSlug) return jsonError("Invalid project slug.", 400);

    const conflict = await prisma.project.findFirst({
      where: { slug: nextSlug, id: { not: id } },
      select: { id: true },
    });
    if (conflict) {
      return jsonError("Another project already uses this slug.", 409);
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.projectRevision.create({
        data: {
          projectId: id,
          title: existing.title,
          summary: `Snapshot prior to edit (${new Date().toISOString()})`,
          snapshotJson: {
            title: existing.title,
            subtitle: existing.subtitle,
            description: existing.description,
            category: existing.category,
            techStack: existing.techStack,
            problemStatement: existing.problemStatement,
            solution: existing.solution,
            technicalArchitecture: existing.technicalArchitecture,
            engineeringDecisions: existing.engineeringDecisions,
            challenges: existing.challenges,
            outcomes: existing.outcomes,
            caseStudyMarkdown: existing.caseStudyMarkdown,
          },
        },
      });
      if (parsed.media) {
        await tx.projectMedia.deleteMany({ where: { projectId: id } });
      }
      return tx.project.update({
        where: { id },
        data: {
          slug: nextSlug,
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
          ...(parsed.architectureNodes !== undefined
            ? {
                architectureNodes:
                  parsed.architectureNodes === null
                    ? undefined
                    : (parsed.architectureNodes as object),
              }
            : {}),
          seoTitle: parsed.seoTitle || null,
          seoDescription: parsed.seoDescription || null,
          scheduledPublishAt: parsed.scheduledPublishAt
            ? new Date(parsed.scheduledPublishAt)
            : null,
          ...(parsed.isPublished && !existing.publishedAt
            ? { publishedAt: new Date() }
            : {}),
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
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_PROJECT",
      entity: "Project",
      entityId: id,
      details: { title: updated.title, isPublished: updated.isPublished },
      ipAddress: hashIp(getClientIp(request)),
    });

    revalidatePortfolio();
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) return jsonError("Project not found.", 404);

  await prisma.project.delete({ where: { id } });

  await recordAuditLog({
    userId: auth.admin.userId,
    action: "DELETE_PROJECT",
    entity: "Project",
    entityId: id,
    details: { title: existing.title },
    ipAddress: hashIp(getClientIp(request)),
  });

  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
