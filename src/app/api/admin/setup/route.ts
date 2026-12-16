import { timingSafeEqual } from "node:crypto";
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
  hashPassword,
  verifySameOrigin,
} from "@/lib/security";
import { adminSetupSchema } from "@/lib/validators";

export async function GET() {
  const count = await prisma.adminUser.count();
  return jsonOk({
    needsSetup: count === 0,
    requiresSetupToken: Boolean(process.env.ADMIN_SETUP_TOKEN?.trim()),
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(
      `admin-setup:${hashIp(ip)}`,
      5,
      15 * 60 * 1000
    );
    if (!limit.allowed) {
      return jsonError(
        `Too many setup attempts. Retry in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const existingCount = await prisma.adminUser.count();
    if (existingCount > 0) {
      return jsonError(
        "Administrator account already exists. Public registration is disabled.",
        403
      );
    }

    const body = await request.json();
    const parsed = adminSetupSchema.parse(body);

    const expectedToken = process.env.ADMIN_SETUP_TOKEN?.trim();
    if (expectedToken) {
      const provided = parsed.setupToken?.trim() || "";
      const expectedBuf = Buffer.from(expectedToken);
      const providedBuf = Buffer.from(provided);
      if (
        expectedBuf.length !== providedBuf.length ||
        !timingSafeEqual(expectedBuf, providedBuf)
      ) {
        return jsonError("Invalid setup token.", 403);
      }
    }

    const passwordHash = await hashPassword(parsed.password);
    const user = await prisma.adminUser.create({
      data: {
        email: parsed.email.toLowerCase(),
        name: parsed.name,
        passwordHash,
      },
    });

    const { token, expiresAt } = await createAdminSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      ipAddress: hashIp(ip),
      userAgent: request.headers.get("user-agent"),
    });

    await setSessionCookie(token, expiresAt);
    await recordAuditLog({
      userId: user.id,
      action: "ADMIN_INITIAL_SETUP",
      entity: "AdminUser",
      entityId: user.id,
      ipAddress: hashIp(ip),
    });

    return jsonOk(
      {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
