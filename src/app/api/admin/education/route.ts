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
import { educationSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const entries = await prisma.educationEntry.findMany({
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });
  return jsonOk(entries);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = educationSchema.parse(body);

    const created = await prisma.educationEntry.create({
      data: {
        degree: parsed.degree,
        fieldOfStudy: parsed.fieldOfStudy || null,
        institution: parsed.institution,
        location: parsed.location || null,
        startDate: new Date(parsed.startDate),
        endDate: parsed.endDate && !parsed.isCurrent ? new Date(parsed.endDate) : null,
        isCurrent: parsed.isCurrent,
        summary: parsed.summary || null,
        highlights: parsed.highlights,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "CREATE_EDUCATION",
      entity: "EducationEntry",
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
      !body.degree
    ) {
      const updated = await prisma.educationEntry.update({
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

    const parsed = educationSchema.parse(body);
    const updated = await prisma.educationEntry.update({
      where: { id },
      data: {
        degree: parsed.degree,
        fieldOfStudy: parsed.fieldOfStudy || null,
        institution: parsed.institution,
        location: parsed.location || null,
        startDate: new Date(parsed.startDate),
        endDate: parsed.endDate && !parsed.isCurrent ? new Date(parsed.endDate) : null,
        isCurrent: parsed.isCurrent,
        summary: parsed.summary || null,
        highlights: parsed.highlights,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_EDUCATION",
      entity: "EducationEntry",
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

    await prisma.educationEntry.delete({ where: { id } });
    await recordAuditLog({
      userId: auth.admin.userId,
      action: "DELETE_EDUCATION",
      entity: "EducationEntry",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
