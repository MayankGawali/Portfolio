import type { NextRequest } from "next/server";
import { jsonOk, requireAdminApi } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/auth";
import {
  getGitHubIntelligence,
  invalidateGitHubCache,
} from "@/lib/github";
import { prisma } from "@/lib/prisma";
import { getClientIp, hashIp } from "@/lib/security";

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  invalidateGitHubCache();
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "singleton" },
    select: { githubUsername: true },
  });

  const data = await getGitHubIntelligence(settings?.githubUsername);

  await recordAuditLog({
    userId: auth.admin.userId,
    action: "SYNC_GITHUB_INTELLIGENCE",
    entity: "GitHub",
    details: {
      username: settings?.githubUsername || null,
      status: data.status,
      repoCount: data.repositories.length,
    },
    ipAddress: hashIp(getClientIp(request)),
  });

  return jsonOk(data);
}
