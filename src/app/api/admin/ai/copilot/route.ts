import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-utils";
import {
  generateGroundedCompletion,
  getAiServiceStatus,
} from "@/lib/ai/provider";
import { recordAuditLog } from "@/lib/auth";
import { getClientIp, hashIp } from "@/lib/security";

const copilotSchema = z.object({
  task: z.enum([
    "project_case_study",
    "seo_metadata",
    "about_polish",
    "enquiry_summary",
  ]),
  title: z.string().trim().max(200).optional(),
  techStack: z.array(z.string()).max(30).optional(),
  notes: z.string().trim().min(5).max(4000),
});

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = copilotSchema.parse(body);

    const status = await getAiServiceStatus();
    if (status.provider === "retrieval") {
      return jsonOk({
        mode: "unconfigured",
        provider: "retrieval",
        message:
          "No external LLM API key is configured yet. Set OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY in .env to enable AI drafting in Admin Copilot.",
        requiredEnvVars: ["OPENAI_API_KEY", "GEMINI_API_KEY", "ANTHROPIC_API_KEY"],
        draft: null,
      });
    }

    const systemPrompt = [
      "You are Portfolio Intelligence inside a developer CMS admin dashboard.",
      "Draft clean, factual engineering copy strictly from the administrator's provided notes and technology stack.",
      "Never invent metrics, user counts, employer names, or unverified features.",
      "Return clear structured markdown or plain paragraphs ready for administrator review before saving.",
    ].join(" ");

    const userPrompt = [
      `Task: ${parsed.task}`,
      parsed.title ? `Title / Subject: ${parsed.title}` : "",
      parsed.techStack?.length
        ? `Technologies: ${parsed.techStack.join(", ")}`
        : "",
      `Admin Source Notes:\n${parsed.notes}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const result = await generateGroundedCompletion({
      feature: `admin-copilot:${parsed.task}`,
      systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
      fallbackText: "",
      queryPreview: `${parsed.task}: ${parsed.title || parsed.notes.slice(0, 60)}`,
      ip: getClientIp(request),
      maxTokens: 900,
    });

    if (result.mode === "provider_error" || !result.text) {
      return jsonError(
        result.errorMessage || "AI Copilot could not generate a draft.",
        502
      );
    }

    await recordAuditLog({
      userId: auth.admin.userId,
      action: "AI_COPILOT_DRAFT",
      entity: "AiCopilot",
      details: {
        task: parsed.task,
        provider: result.provider,
        model: result.model,
      },
      ipAddress: hashIp(getClientIp(request)),
    });

    return jsonOk({
      mode: result.mode,
      provider: result.provider,
      model: result.model,
      latencyMs: result.latencyMs,
      promptTokens: result.promptTokens ?? null,
      completionTokens: result.completionTokens ?? null,
      draft: result.text,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
