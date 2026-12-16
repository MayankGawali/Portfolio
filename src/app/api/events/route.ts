import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, hashIp, verifySameOrigin } from "@/lib/security";
import { portfolioEventSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const ipHash = hashIp(getClientIp(request));
    const limit = checkRateLimit(`events:${ipHash}`, 90, 60 * 1000);
    if (!limit.allowed) {
      return jsonOk({ recorded: false, throttled: true });
    }

    const body = await request.json();
    const parsed = portfolioEventSchema.parse(body);

    const rawRef = request.headers.get("referer");
    let safeRef: string | null = null;
    if (rawRef) {
      try {
        safeRef = new URL(rawRef).pathname.slice(0, 140);
      } catch {
        safeRef = null;
      }
    }

    await prisma.portfolioEvent.create({
      data: {
        eventType: parsed.eventType,
        path: parsed.path,
        target: parsed.target ?? null,
        referrer: safeRef,
      },
    });

    return jsonOk({ recorded: true });
  } catch (err) {
    return handleApiError(err);
  }
}
