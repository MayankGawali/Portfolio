import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/auth";
import { revalidatePortfolio } from "@/lib/portfolio-data";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp } from "@/lib/security";
import { aboutProfileSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const about = await prisma.aboutProfile.findUnique({
    where: { id: "singleton" },
  });
  return jsonOk(about);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = aboutProfileSchema.parse(body);

    const updated = await prisma.aboutProfile.upsert({
      where: { id: "singleton" },
      update: {
        ...parsed,
        portraitUrl: parsed.portraitUrl || null,
        portraitAlt: parsed.portraitAlt || null,
        location: parsed.location || null,
      },
      create: {
        id: "singleton",
        ...parsed,
        portraitUrl: parsed.portraitUrl || null,
        portraitAlt: parsed.portraitAlt || null,
        location: parsed.location || null,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_ABOUT_PROFILE",
      entity: "AboutProfile",
      entityId: "singleton",
      ipAddress: hashIp(getClientIp(request)),
    });

    revalidatePortfolio();
    return jsonOk(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
