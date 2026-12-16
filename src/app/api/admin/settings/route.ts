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
import { siteSettingsSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
  });
  return jsonOk(settings);
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = siteSettingsSchema.parse(body);

    const updated = await prisma.siteSettings.upsert({
      where: { id: "singleton" },
      update: {
        ...parsed,
        githubUsername: parsed.githubUsername || null,
        whatsappUrl: parsed.whatsappUrl || null,
        contactEmail: parsed.contactEmail || null,
        seoOgImageUrl: parsed.seoOgImageUrl || null,
        canonicalUrl: parsed.canonicalUrl || null,
      },
      create: {
        id: "singleton",
        ...parsed,
        githubUsername: parsed.githubUsername || null,
        whatsappUrl: parsed.whatsappUrl || null,
        contactEmail: parsed.contactEmail || null,
        seoOgImageUrl: parsed.seoOgImageUrl || null,
        canonicalUrl: parsed.canonicalUrl || null,
      },
    });

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "UPDATE_SITE_SETTINGS",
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
