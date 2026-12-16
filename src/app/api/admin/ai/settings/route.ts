import type { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, jsonOk, requireAdminApi } from "@/lib/api-utils";
import { getAiServiceStatus } from "@/lib/ai/provider";
import { recordAuditLog } from "@/lib/auth";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp } from "@/lib/security";

const aiSettingsSchema = z.object({
  aiEnabled: z.boolean(),
  aiProvider: z.enum(["auto", "openai", "gemini", "anthropic", "retrieval"]),
  aiModel: z.string().trim().max(100).optional().nullable(),
  aiDailyBudget: z.number().int().min(1).max(10000),
  aiSystemNotes: z.string().trim().max(2000).optional().nullable(),
  customCursorEnabled: z.boolean().optional(),
  announcementActive: z.boolean().optional(),
  announcementText: z.string().trim().max(260).optional().nullable(),
});

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const [status, logs] = await Promise.all([
    getAiServiceStatus(),
    prisma.aiRequestLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return jsonOk({ status, logs });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = aiSettingsSchema.parse(body);

    const updated = await prisma.siteSettings.update({
      where: { id: "singleton" },
      data: {
        aiEnabled: parsed.aiEnabled,
        aiProvider: parsed.aiProvider,
        aiModel: parsed.aiModel || null,
        aiDailyBudget: parsed.aiDailyBudget,
        aiSystemNotes: parsed.aiSystemNotes || null,
        ...(typeof parsed.customCursorEnabled === "boolean"
          ? { customCursorEnabled: parsed.customCursorEnabled }
          : {}),
        ...(typeof parsed.announcementActive === "boolean"
          ? { announcementActive: parsed.announcementActive }
          : {}),
        ...(parsed.announcementText !== undefined
          ? { announcementText: parsed.announcementText || null }
          : {}),
      },
      select: {
        aiEnabled: true,
        aiProvider: true,
        aiModel: true,
        aiDailyBudget: true,
        aiSystemNotes: true,
        customCursorEnabled: true,
        announcementActive: true,
        announcementText: true,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_AI_SETTINGS",
      entity: "SiteSettings",
      entityId: "singleton",
      ipAddress: hashIp(getClientIp(request)),
    });

    revalidatePortfolio();
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
