import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp } from "@/lib/security";

const patchMediaSchema = z.object({
  altText: z.string().trim().max(240).nullable(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = patchMediaSchema.parse(body);

    const updated = await prisma.mediaAsset.update({
      where: { id },
      data: { altText: parsed.altText || null },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_MEDIA_ALT",
      entity: "MediaAsset",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });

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

  try {
    const { id } = await context.params;
    const existing = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!existing) return jsonError("Media asset not found.", 404);

    await prisma.mediaAsset.delete({ where: { id } });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "DELETE_MEDIA_ASSET",
      entity: "MediaAsset",
      entityId: id,
      details: { filename: existing.filename },
      ipAddress: hashIp(getClientIp(request)),
    });

    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
