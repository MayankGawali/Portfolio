import type { NextRequest } from "next/server";
import { jsonOk, requireAdminApi } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const totalBytes = assets.reduce((acc, a) => acc + a.sizeBytes, 0);
  return jsonOk({ assets, totalBytes });
}
