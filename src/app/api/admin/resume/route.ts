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
import { resumeSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const resumes = await prisma.resumeAsset.findMany({
    orderBy: [{ isPublished: "desc" }, { updatedAt: "desc" }],
  });
  return jsonOk(resumes);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = resumeSchema.parse(body);

    const created = await prisma.$transaction(async (tx) => {
      if (parsed.isPublished) {
        await tx.resumeAsset.updateMany({
          where: { isPublished: true },
          data: { isPublished: false },
        });
      }
      return tx.resumeAsset.create({
        data: {
          title: parsed.title,
          summary: parsed.summary || null,
          fileUrl: parsed.fileUrl,
          fileName: parsed.fileName,
          fileSize: parsed.fileSize,
          versionLabel: parsed.versionLabel || null,
          skillsSummary: parsed.skillsSummary,
          isPublished: parsed.isPublished,
        },
      });
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "CREATE_RESUME",
      entity: "ResumeAsset",
      entityId: created.id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return jsonError("Missing id.", 400);

    const parsed = resumeSchema.partial().parse(body);
    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.isPublished) {
        await tx.resumeAsset.updateMany({
          where: { id: { not: id }, isPublished: true },
          data: { isPublished: false },
        });
      }
      return tx.resumeAsset.update({
        where: { id },
        data: {
          ...(parsed.title !== undefined ? { title: parsed.title } : {}),
          ...(parsed.summary !== undefined
            ? { summary: parsed.summary || null }
            : {}),
          ...(parsed.fileUrl !== undefined ? { fileUrl: parsed.fileUrl } : {}),
          ...(parsed.fileName !== undefined
            ? { fileName: parsed.fileName }
            : {}),
          ...(parsed.fileSize !== undefined
            ? { fileSize: parsed.fileSize }
            : {}),
          ...(parsed.versionLabel !== undefined
            ? { versionLabel: parsed.versionLabel || null }
            : {}),
          ...(parsed.skillsSummary !== undefined
            ? { skillsSummary: parsed.skillsSummary }
            : {}),
          ...(parsed.isPublished !== undefined
            ? { isPublished: parsed.isPublished }
            : {}),
        },
      });
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_RESUME",
      entity: "ResumeAsset",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") || "";
    if (!id) return jsonError("Missing id parameter.", 400);

    await prisma.resumeAsset.delete({ where: { id } });
    await recordAuditLog({
      userId: auth.admin.userId,
      action: "DELETE_RESUME",
      entity: "ResumeAsset",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
