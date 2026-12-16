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
import { certificationSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const entries = await prisma.certification.findMany({
    orderBy: [{ sortOrder: "asc" }, { issuedAt: "desc" }],
  });
  return jsonOk(entries);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = certificationSchema.parse(body);

    const created = await prisma.certification.create({
      data: {
        title: parsed.title,
        issuer: parsed.issuer,
        credentialId: parsed.credentialId || null,
        credentialUrl: parsed.credentialUrl || null,
        issuedAt: parsed.issuedAt ? new Date(parsed.issuedAt) : null,
        expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null,
        summary: parsed.summary || null,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "CREATE_CERTIFICATION",
      entity: "Certification",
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
      !body.title
    ) {
      const updated = await prisma.certification.update({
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

    const parsed = certificationSchema.parse(body);
    const updated = await prisma.certification.update({
      where: { id },
      data: {
        title: parsed.title,
        issuer: parsed.issuer,
        credentialId: parsed.credentialId || null,
        credentialUrl: parsed.credentialUrl || null,
        issuedAt: parsed.issuedAt ? new Date(parsed.issuedAt) : null,
        expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null,
        summary: parsed.summary || null,
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_CERTIFICATION",
      entity: "Certification",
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

    await prisma.certification.delete({ where: { id } });
    await recordAuditLog({
      userId: auth.admin.userId,
      action: "DELETE_CERTIFICATION",
      entity: "Certification",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });
    revalidatePortfolio();
    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
