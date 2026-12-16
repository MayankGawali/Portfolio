import type { NextRequest } from "next/server";
import { jsonOk, requireAdminApi } from "@/lib/api-utils";
import { runContentQualityAudit } from "@/lib/ai/auditor";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  const report = await runContentQualityAudit();
  return jsonOk(report);
}
