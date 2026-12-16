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
import { experienceSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const entries = await prisma.experienceEntry.findMany({
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });
  return jsonOk(entries);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = experienceSchema.parse(body);

    const created = await prisma.experienceEntry.create({
      data: {
        kind: parsed.kind,
        roleTitle: parsed.roleTitle,
        organization: parsed.organization,
        location: parsed.location || null,
        startDate: new Date(parsed.startDate),
        endDate: parsed.endDate && !parsed.isCurrent ? new Date(parsed.endDate) : null,
        isCurrent: parsed.isCurrent,
        summary: parsed.summary,
        highlights: parsed.highlights,
        techUsed: parsed.techUsed,
        url: parsed.url || null,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "CREATE_EXPERIENCE",
      entity: "ExperienceEntry",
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

    if (
      typeof body.isPublished === "boolean" &&
      Object.keys(body).length <= 3 &&
      !body.roleTitle
    ) {
      const updated = await prisma.experienceEntry.update({
        where: { id },
        data: {
          isPublished: body.isPublished,
          ...(typeof body.sortOrder === "number"
            ? { sortOrder: body.sortOrder }
            : {}),
        },
      });
      revalidatePortfolio();
      return jsonOk(updated);
    }

    const parsed = experienceSchema.parse(body);
    const updated = await prisma.experienceEntry.update({
      where: { id },
      data: {
        kind: parsed.kind,
        roleTitle: parsed.roleTitle,
        organization: parsed.organization,
        location: parsed.location || null,
        startDate: new Date(parsed.startDate),
        endDate: parsed.endDate && !parsed.isCurrent ? new Date(parsed.endDate) : null,
        isCurrent: parsed.isCurrent,
        summary: parsed.summary,
        highlights: parsed.highlights,
        techUsed: parsed.techUsed,
        url: parsed.url || null,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_EXPERIENCE",
      entity: "ExperienceEntry",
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

    await prisma.experienceEntry.delete({ where: { id } });
    await recordAuditLog({
      userId: auth.admin.userId,
      action: "DELETE_EXPERIENCE",
      entity: "ExperienceEntry",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
