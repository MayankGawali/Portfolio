import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { getAuthSecret, sha256Hex } from "@/lib/security";
import type { Prisma } from "@/generated/prisma/client";

export const SESSION_COOKIE_NAME = "portfolio_admin_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export type AuthenticatedAdmin = {
  userId: string;
  email: string;
  name: string;
  sessionId: string;
};

export async function createAdminSession(params: {
  userId: string;
  email: string;
  name: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ token: string; expiresAt: Date }> {
  const sessionSecret = randomBytes(32).toString("hex");
  const tokenHash = sha256Hex(sessionSecret);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const session = await prisma.adminSession.create({
    data: {
      tokenHash,
      userId: params.userId,
      expiresAt,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ? params.userAgent.slice(0, 300) : null,
    },
  });

  const jwt = await new SignJWT({
    sub: params.userId,
    sid: session.id,
    jti: sessionSecret,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getAuthSecret());

  return { token: jwt, expiresAt };
}

export async function setSessionCookie(
  token: string,
  expiresAt: Date
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getAdminSession(): Promise<AuthenticatedAdmin | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getAuthSecret(), {
      algorithms: ["HS256"],
    });

    const userId = typeof payload.sub === "string" ? payload.sub : null;
    const sessionId = typeof payload.sid === "string" ? payload.sid : null;
    const jti = typeof payload.jti === "string" ? payload.jti : null;
    if (!userId || !sessionId || !jti) return null;

    const session = await prisma.adminSession.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    if (!session) return null;
    if (session.userId !== userId) return null;
    if (session.tokenHash !== sha256Hex(jti)) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      await prisma.adminSession
        .delete({ where: { id: session.id } })
        .catch(() => {});
      return null;
    }

    return {
      userId: session.user.id,
      email: session.user.email,
      name: session.user.name,
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function requireAdminPage(): Promise<AuthenticatedAdmin> {
  const adminCount = await prisma.adminUser.count();
  if (adminCount === 0) {
    redirect("/admin/setup");
  }
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export async function revokeCurrentSession(): Promise<void> {
  const session = await getAdminSession();
  if (session) {
    await prisma.adminSession
      .delete({ where: { id: session.sessionId } })
      .catch(() => {});
  }
  await clearSessionCookie();
}

export async function recordAuditLog(params: {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    await prisma.adminAuditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId ?? null,
        details: params.details,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch {
    // Non-blocking audit logging
  }
}
