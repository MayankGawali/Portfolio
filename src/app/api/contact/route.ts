import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-utils";
import { sendContactNotification } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  getClientIp,
  hashIp,
  verifySameOrigin,
} from "@/lib/security";
import { contactSubmissionSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const ip = getClientIp(request);
    const ipHashed = hashIp(ip);
    const limit = checkRateLimit(`contact:${ipHashed}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return jsonError(
        `Too many inquiries sent. Please wait ${limit.retryAfterSeconds} seconds before trying again.`,
        429
      );
    }

    const body = await request.json();
    const parsed = contactSubmissionSchema.parse(body);

    // Honeypot check: silently reject automated bots without storing
    if (parsed.website && parsed.website.trim().length > 0) {
      return jsonError("Spam check triggered.", 400);
    }

    const settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
      select: { contactEmail: true },
    });

    const emailResult = await sendContactNotification({
      name: parsed.name,
      email: parsed.email,
      subject: parsed.subject,
      message: parsed.message,
      recipientOverride: settings?.contactEmail,
    });

    const saved = await prisma.contactMessage.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        subject: parsed.subject,
        category: parsed.category ?? "General",
        message: parsed.message,
        status: "UNREAD",
        emailDelivered: emailResult.delivered,
        emailProviderId: emailResult.providerId ?? null,
        emailError: emailResult.error ?? null,
        ipHash: ipHashed,
        userAgent: request.headers.get("user-agent")?.slice(0, 280) ?? null,
      },
      select: {
        id: true,
        emailDelivered: true,
        createdAt: true,
      },
    });

    if (!emailResult.delivered) {
      return jsonOk(
        {
          id: saved.id,
          storedInInbox: true,
          emailDelivered: false,
          deliveryNote:
            emailResult.reason === "unconfigured"
              ? "Your message was saved securely to the portfolio inbox, though automated email forwarding is not yet configured on the server."
              : "Your message was saved securely to the portfolio inbox, but email forwarding failed. Please also reach out directly if urgent.",
        },
        201
      );
    }

    return jsonOk(
      {
        id: saved.id,
        storedInInbox: true,
        emailDelivered: true,
        deliveryNote: "Your message has been delivered and recorded.",
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
