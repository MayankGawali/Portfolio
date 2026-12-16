import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-utils";
import {
  createAdminSession,
  recordAuditLog,
  setSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  verifyPassword,
  verifySameOrigin,
} from "@/lib/security";
import { adminLoginSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const ip = getClientIp(request);
    const ipHashed = hashIp(ip);
    const limit = checkRateLimit(`admin-login:${ipHashed}`, 7, 15 * 60 * 1000);
    if (!limit.allowed) {
      return jsonError(
        `Too many login attempts. Please retry in ${limit.retryAfterSeconds} seconds.`,
        429
      );
    }

    const body = await request.json();
    const parsed = adminLoginSchema.parse(body);

    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.email.toLowerCase() },
    });

    const valid = user
      ? await verifyPassword(parsed.password, user.passwordHash)
      : false;

    if (!user || !valid) {
      await recordAuditLog({
        action: "ADMIN_LOGIN_FAILED",
        entity: "AdminUser",
        details: { email: parsed.email.toLowerCase() },
        ipAddress: ipHashed,
      });
      return jsonError("Invalid email or password.", 401);
    }

    const { token, expiresAt } = await createAdminSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      ipAddress: ipHashed,
      userAgent: request.headers.get("user-agent"),
    });

    await setSessionCookie(token, expiresAt);
    await recordAuditLog({
      userId: user.id,
      action: "ADMIN_LOGIN_SUCCESS",
      entity: "AdminUser",
      entityId: user.id,
      ipAddress: ipHashed,
    });

    return jsonOk({
      id: user.id,
      email: user.email,
      name: user.name,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
