import { prisma } from "@/lib/prisma";
import { hashIp } from "@/lib/security";

export type ResolvedAiConfig = {
  enabled: boolean;
  provider: "openai" | "gemini" | "anthropic" | "retrieval";
  model: string | null;
  configuredKeys: {
    openai: boolean;
    gemini: boolean;
    anthropic: boolean;
  };
  dailyBudget: number;
  usedToday: number;
  systemNotes: string | null;
};

export type AiCompletionResult = {
  text: string;
  provider: string;
  model: string | null;
  mode: "llm" | "retrieval" | "budget_fallback" | "provider_error";
  promptTokens?: number;
  completionTokens?: number;
  latencyMs: number;
  errorMessage?: string;
};

export async function getAiServiceStatus(): Promise<ResolvedAiConfig> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const [settings, usedToday] = await Promise.all([
    prisma.siteSettings.findUnique({
      where: { id: "singleton" },
      select: {
        aiEnabled: true,
        aiProvider: true,
        aiModel: true,
        aiDailyBudget: true,
        aiSystemNotes: true,
      },
    }),
    prisma.aiRequestLog.count({
      where: { createdAt: { gte: since } },
    }),
  ]);

  const configuredKeys = {
    openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
  };

  const preferred = (
    settings?.aiProvider ||
    process.env.AI_PROVIDER ||
    "auto"
  ).toLowerCase();

  let resolved: ResolvedAiConfig["provider"] = "retrieval";
  if (preferred === "openai" && configuredKeys.openai) resolved = "openai";
  else if (preferred === "gemini" && configuredKeys.gemini) resolved = "gemini";
  else if (preferred === "anthropic" && configuredKeys.anthropic)
    resolved = "anthropic";
  else if (preferred === "auto") {
    if (configuredKeys.openai) resolved = "openai";
    else if (configuredKeys.gemini) resolved = "gemini";
    else if (configuredKeys.anthropic) resolved = "anthropic";
  }

  let defaultModel: string | null = null;
  if (resolved === "openai") {
    defaultModel = settings?.aiModel || process.env.OPENAI_MODEL || "gpt-4o-mini";
  } else if (resolved === "gemini") {
    defaultModel = settings?.aiModel || process.env.GEMINI_MODEL || "gemini-2.5-flash";
  } else if (resolved === "anthropic") {
    defaultModel =
      settings?.aiModel ||
      process.env.ANTHROPIC_MODEL ||
      "claude-3-5-haiku-latest";
  }

  return {
    enabled: settings?.aiEnabled ?? true,
    provider: resolved,
    model: defaultModel,
    configuredKeys,
    dailyBudget: settings?.aiDailyBudget ?? 120,
    usedToday,
    systemNotes: settings?.aiSystemNotes ?? null,
  };
}

export async function logAiRequest(entry: {
  feature: string;
  provider: string;
  model?: string | null;
  queryPreview?: string;
  promptTokens?: number;
  completionTokens?: number;
  latencyMs: number;
  status: string;
  errorMessage?: string;
  ip?: string;
}) {
  try {
    await prisma.aiRequestLog.create({
      data: {
        feature: entry.feature,
        provider: entry.provider,
        model: entry.model ?? null,
        queryPreview: entry.queryPreview ? entry.queryPreview.slice(0, 140) : null,
        promptTokens: entry.promptTokens ?? null,
        completionTokens: entry.completionTokens ?? null,
        latencyMs: entry.latencyMs,
        status: entry.status,
        errorMessage: entry.errorMessage ? entry.errorMessage.slice(0, 300) : null,
        ipHash: entry.ip ? hashIp(entry.ip) : null,
      },
    });
  } catch {
    // Logging errors must never crash visitor requests
  }
}

async function callOpenAiCompatible(
  model: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens = 700
): Promise<{ text: string; promptTokens?: number; completionTokens?: number }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured.");
  const baseUrl = (
    process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1"
  ).replace(/\/$/, "");

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: maxTokens,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI API status ${res.status}: ${errText.slice(0, 180)}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const text = json.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("OpenAI returned empty content.");
  return {
    text,
    promptTokens: json.usage?.prompt_tokens,
    completionTokens: json.usage?.completion_tokens,
  };
}

async function callGemini(
  model: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens = 700
): Promise<{ text: string; promptTokens?: number; completionTokens?: number }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: maxTokens,
        },
      }),
      signal: AbortSignal.timeout(20000),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini API status ${res.status}: ${errText.slice(0, 180)}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };
  const text = json.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();
  if (!text) throw new Error("Gemini returned empty content.");
  return {
    text,
    promptTokens: json.usageMetadata?.promptTokenCount,
    completionTokens: json.usageMetadata?.candidatesTokenCount,
  };
}

async function callAnthropic(
  model: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  maxTokens = 700
): Promise<{ text: string; promptTokens?: number; completionTokens?: number }> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured.");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature: 0.2,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Anthropic API status ${res.status}: ${errText.slice(0, 180)}`);
  }

  const json = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>;
    usage?: { input_tokens?: number; output_tokens?: number };
  };
  const text = json.content
    ?.filter((block) => block.type === "text")
    .map((block) => block.text || "")
    .join("\n")
    .trim();
  if (!text) throw new Error("Anthropic returned empty content.");
  return {
    text,
    promptTokens: json.usage?.input_tokens,
    completionTokens: json.usage?.output_tokens,
  };
}

export async function generateGroundedCompletion(params: {
  feature: string;
  systemPrompt: string;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  fallbackText: string;
  queryPreview?: string;
  ip?: string;
  maxTokens?: number;
}): Promise<AiCompletionResult> {
  const started = Date.now();
  const status = await getAiServiceStatus();

  if (!status.enabled || status.provider === "retrieval" || !status.model) {
    const latencyMs = Date.now() - started;
    await logAiRequest({
      feature: params.feature,
      provider: "retrieval",
      model: null,
      queryPreview: params.queryPreview,
      latencyMs,
      status: "RETRIEVAL_FALLBACK",
      ip: params.ip,
    });
    return {
      text: params.fallbackText,
      provider: "retrieval",
      model: null,
      mode: "retrieval",
      latencyMs,
    };
  }

  if (status.usedToday >= status.dailyBudget) {
    const latencyMs = Date.now() - started;
    await logAiRequest({
      feature: params.feature,
      provider: status.provider,
      model: status.model,
      queryPreview: params.queryPreview,
      latencyMs,
      status: "BUDGET_EXCEEDED",
      errorMessage: "Daily AI budget reached; served grounded retrieval.",
      ip: params.ip,
    });
    return {
      text: params.fallbackText,
      provider: "retrieval",
      model: null,
      mode: "budget_fallback",
      latencyMs,
    };
  }

  try {
    let out: { text: string; promptTokens?: number; completionTokens?: number };
    if (status.provider === "openai") {
      out = await callOpenAiCompatible(
        status.model,
        params.systemPrompt,
        params.messages,
        params.maxTokens
      );
    } else if (status.provider === "gemini") {
      out = await callGemini(
        status.model,
        params.systemPrompt,
        params.messages,
        params.maxTokens
      );
    } else {
      out = await callAnthropic(
        status.model,
        params.systemPrompt,
        params.messages,
        params.maxTokens
      );
    }

    const latencyMs = Date.now() - started;
    await logAiRequest({
      feature: params.feature,
      provider: status.provider,
      model: status.model,
      queryPreview: params.queryPreview,
      promptTokens: out.promptTokens,
      completionTokens: out.completionTokens,
      latencyMs,
      status: "OK",
      ip: params.ip,
    });

    return {
      text: out.text,
      provider: status.provider,
      model: status.model,
      mode: "llm",
      promptTokens: out.promptTokens,
      completionTokens: out.completionTokens,
      latencyMs,
    };
  } catch (err) {
    const latencyMs = Date.now() - started;
    const message = err instanceof Error ? err.message : "AI provider error.";
    await logAiRequest({
      feature: params.feature,
      provider: status.provider,
      model: status.model,
      queryPreview: params.queryPreview,
      latencyMs,
      status: "ERROR",
      errorMessage: message,
      ip: params.ip,
    });

    return {
      text: params.fallbackText,
      provider: status.provider,
      model: status.model,
      mode: "provider_error",
      latencyMs,
      errorMessage: message,
    };
  }
}
