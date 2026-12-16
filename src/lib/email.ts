import { Resend } from "resend";

export type EmailSendResult = {
  delivered: boolean;
  providerId?: string;
  error?: string;
  reason?: "unconfigured" | "provider_error";
};

export async function sendContactNotification(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
  recipientOverride?: string | null;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "Portfolio Contact <onboarding@resend.dev>";
  const toEmail =
    params.recipientOverride?.trim() || process.env.CONTACT_TO_EMAIL?.trim();

  if (!apiKey || !toEmail) {
    return {
      delivered: false,
      reason: "unconfigured",
      error:
        "Email delivery provider (RESEND_API_KEY / CONTACT_TO_EMAIL) is not configured.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: params.email,
      subject: `[Portfolio Inquiry] ${params.subject}`,
      text: [
        `New portfolio contact submission`,
        `--------------------------------`,
        `From: ${params.name} <${params.email}>`,
        `Subject: ${params.subject}`,
        ``,
        params.message,
      ].join("\n"),
    });

    if (error) {
      return {
        delivered: false,
        reason: "provider_error",
        error: error.message || "Email provider rejected the message.",
      };
    }

    return {
      delivered: true,
      providerId: data?.id,
    };
  } catch (err) {
    return {
      delivered: false,
      reason: "provider_error",
      error: err instanceof Error ? err.message : "Email send failed.",
    };
  }
}
