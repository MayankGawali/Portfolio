import type { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/api-utils";
import {
  getAdminSession,
  recordAuditLog,
  revokeCurrentSession,
} from "@/lib/auth";
import { getClientIp, hashIp, verifySameOrigin } from "@/lib/security";

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return jsonError("Invalid request origin.", 403);
  }

  const session = await getAdminSession();
  await revokeCurrentSession();

  if (session) {
    await recordAuditLog({
      userId: session.userId,
      action: "ADMIN_LOGOUT",
      entity: "AdminSession",
      entityId: session.sessionId,
      ipAddress: hashIp(getClientIp(request)),
    });
  }

  return jsonOk({ loggedOut: true });
}
