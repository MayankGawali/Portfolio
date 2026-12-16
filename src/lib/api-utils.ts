import { NextResponse, type NextRequest } from "next/server";
import { ZodError } from "zod";
import { getAdminSession, type AuthenticatedAdmin } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function jsonError(
  message: string,
  status = 400,
  details?: unknown
) {
  return NextResponse.json(
    { ok: false, error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    return jsonError(
      err.issues[0]?.message || "Validation failed.",
      400,
      err.issues
    );
  }
  const message =
    err instanceof Error ? err.message : "An unexpected server error occurred.";
  return jsonError(message, 500);
}

export async function requireAdminApi(
  request: NextRequest,
  options?: { checkOrigin?: boolean }
): Promise<
  | { admin: AuthenticatedAdmin; errorResponse?: never }
  | { admin?: never; errorResponse: NextResponse }
> {
  if (options?.checkOrigin !== false && request.method !== "GET") {
    if (!verifySameOrigin(request)) {
      return {
        errorResponse: jsonError("Cross-origin request rejected.", 403),
      };
    }
  }

  const admin = await getAdminSession();
  if (!admin) {
    return {
      errorResponse: jsonError("Authentication required.", 401),
    };
  }

  return { admin };
}
