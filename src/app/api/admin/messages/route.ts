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

const patchMessageSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["UNREAD", "READ", "REPLIED", "ARCHIVED"]).optional(),
  category: z
    .enum(["Engineering Role", "Freelance / Consulting", "Collaboration", "General"])
    .optional(),
  priority: z.enum(["LOW", "NORMAL", "HIGH"]).optional(),
  adminNotes: z.string().trim().max(2000).nullable().optional(),
});

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return jsonOk(messages);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = patchMessageSchema.parse(body);

    const updated = await prisma.contactMessage.update({
      where: { id: parsed.id },
      data: {
        ...(parsed.status ? { status: parsed.status } : {}),
        ...(parsed.category ? { category: parsed.category } : {}),
        ...(parsed.priority ? { priority: parsed.priority } : {}),
        ...(parsed.adminNotes !== undefined
          ? { adminNotes: parsed.adminNotes || null }
          : {}),
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_MESSAGE_STATUS",
      entity: "ContactMessage",
      entityId: parsed.id,
      details: { status: parsed.status },
      ipAddress: hashIp(getClientIp(request)),
    });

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

    await prisma.contactMessage.delete({ where: { id } });
    await recordAuditLog({
      userId: auth.admin.userId,
      action: "DELETE_MESSAGE",
      entity: "ContactMessage",
      entityId: id,
      ipAddress: hashIp(getClientIp(request)),
    });

    return jsonOk({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
