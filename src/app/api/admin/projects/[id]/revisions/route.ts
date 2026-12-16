import type { NextRequest } from "next/server";
import { z } from "zod";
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

const restoreSchema = z.object({
  revisionId: z.string().min(1),
});

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const revisions = await prisma.projectRevision.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return jsonOk(revisions);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const { revisionId } = restoreSchema.parse(body);

    const revision = await prisma.projectRevision.findFirst({
      where: { id: revisionId, projectId: id },
    });
    if (!revision) return jsonError("Revision snapshot not found.", 404);

    const snapshot = revision.snapshotJson as Record<string, unknown>;
    const updated = await prisma.project.update({
      where: { id },
      data: {
        title: typeof snapshot.title === "string" ? snapshot.title : undefined,
        subtitle:
          typeof snapshot.subtitle === "string" ? snapshot.subtitle : null,
        description:
          typeof snapshot.description === "string"
            ? snapshot.description
            : undefined,
        category:
          typeof snapshot.category === "string" ? snapshot.category : undefined,
        techStack: Array.isArray(snapshot.techStack)
          ? snapshot.techStack.filter((t): t is string => typeof t === "string")
          : undefined,
        problemStatement:
          typeof snapshot.problemStatement === "string"
            ? snapshot.problemStatement
            : null,
        solution:
          typeof snapshot.solution === "string" ? snapshot.solution : null,
        technicalArchitecture:
          typeof snapshot.technicalArchitecture === "string"
            ? snapshot.technicalArchitecture
            : null,
        engineeringDecisions:
          typeof snapshot.engineeringDecisions === "string"
            ? snapshot.engineeringDecisions
            : null,
        challenges:
          typeof snapshot.challenges === "string" ? snapshot.challenges : null,
        outcomes:
          typeof snapshot.outcomes === "string" ? snapshot.outcomes : null,
        caseStudyMarkdown:
          typeof snapshot.caseStudyMarkdown === "string"
            ? snapshot.caseStudyMarkdown
            : null,
      },
      include: { media: { orderBy: { sortOrder: "asc" } } },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "RESTORE_PROJECT_REVISION",
      entity: "Project",
      entityId: id,
      details: { revisionId, title: updated.title },
      ipAddress: hashIp(getClientIp(request)),
    });

    revalidatePortfolio();
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
