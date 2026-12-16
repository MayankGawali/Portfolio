import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-utils";
import { generateGroundedCompletion } from "@/lib/ai/provider";
import { detectPromptInjection } from "@/lib/ai/retrieval";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import { checkRateLimit, getClientIp, hashIp, verifySameOrigin } from "@/lib/security";
import { aiContactAssistSchema } from "@/lib/validators";

function inferCategory(
  text: string
): "Engineering Role" | "Freelance / Consulting" | "Collaboration" | "General" {
  const lower = text.toLowerCase();
  if (/(hire|role|position|interview|resume|full[- ]?time|job|recruiter|opening)/.test(lower)) {
    return "Engineering Role";
  }
  if (/(build|mvp|freelance|contract|client|budget|startup|quote|website|app)/.test(lower)) {
    return "Freelance / Consulting";
  }
  if (/(collaborat|open source|hackathon|partner|co-build|research)/.test(lower)) {
    return "Collaboration";
  }
  return "General";
}

function collectMissingDetails(text: string): string[] {
  const lower = text.toLowerCase();
  const missing: string[] = [];
  if (!/(week|month|q[1-4]|timeline|deadline|urgent|asap|\d{4})/.test(lower)) {
    missing.push("Target timeline or start window");
  }
  if (!/(stack|react|next|python|node|api|database|frontend|backend|role|scope|feature)/.test(lower)) {
    missing.push("Primary technical stack or role focus");
  }
  if (text.trim().length < 50) {
    missing.push("Brief context on goals or deliverables");
  }
  return missing;
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`ai:contact:${hashIp(ip)}`, 15, 10 * 60 * 1000);
    if (!limit.allowed) {
      return jsonError(
        `Assistant limit reached. Wait ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const parsed = aiContactAssistSchema.parse(body);

    if (detectPromptInjection(parsed.roughIdea)) {
      return jsonError("Unsupported input text.", 400);
    }

    const portfolio = await getPublicPortfolioData();
    const category = inferCategory(parsed.roughIdea);
    const missingDetails = collectMissingDetails(parsed.roughIdea);

    const words = parsed.roughIdea
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length >= 3);

    const relevantProjects = portfolio.projects
      .filter((p) =>
        words.some(
          (w) =>
            p.title.toLowerCase().includes(w) ||
            p.description.toLowerCase().includes(w) ||
            p.techStack.some((t) => t.toLowerCase().includes(w))
        )
      )
      .slice(0, 3)
      .map((p) => ({ slug: p.slug, title: p.title }));

    const greeting = parsed.senderName?.trim()
      ? `Hi ${portfolio.settings?.heroName || "there"}, I'm ${parsed.senderName.trim()}.`
      : `Hi ${portfolio.settings?.heroName || "there"},`;

    const suggestedSubject =
      category === "Engineering Role"
        ? "Engineering Role Inquiry & Technical Discussion"
        : category === "Freelance / Consulting"
          ? "Product Engineering / Architecture Consultation"
          : category === "Collaboration"
            ? "Technical Collaboration Opportunity"
            : "Portfolio Engineering Inquiry";

    const deterministicDraft = [
      greeting,
      "",
      parsed.roughIdea.trim(),
      "",
      missingDetails.length > 0
        ? `Happy to share additional details on: ${missingDetails.join("; ")}.`
        : "Looking forward to discussing next steps.",
    ].join("\n");

    const completion = await generateGroundedCompletion({
      feature: "contact-assist",
      systemPrompt:
        "Rewrite the visitor's rough note into a clear, concise, professional contact inquiry. Do NOT make commitments, quote pricing, or invent availability on behalf of the developer. Keep it natural and editable.",
      messages: [
        {
          role: "user",
          content: `Sender name: ${parsed.senderName || "Visitor"}\nCategory: ${category}\nRough note: ${parsed.roughIdea}`,
        },
      ],
      fallbackText: deterministicDraft,
      queryPreview: parsed.roughIdea,
      ip,
      maxTokens: 320,
    });

    return jsonOk({
      category,
      suggestedSubject,
      structuredMessage: completion.text,
      missingDetails,
      relevantProjects,
      mode: completion.mode,
      provider: completion.provider,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
