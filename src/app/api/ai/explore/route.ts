import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-utils";
import { generateGroundedCompletion } from "@/lib/ai/provider";
import { detectPromptInjection } from "@/lib/ai/retrieval";
import { getGitHubIntelligence } from "@/lib/github";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import { checkRateLimit, getClientIp, hashIp, verifySameOrigin } from "@/lib/security";
import { aiExploreRequestSchema } from "@/lib/validators";

function scoreTokens(haystack: string, tokens: string[]): number {
  const lower = haystack.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (lower.includes(token)) score += 1;
  }
  return score;
}

export async function POST(request: NextRequest) {
  try {
    if (!verifySameOrigin(request)) {
      return jsonError("Invalid request origin.", 403);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`ai:explore:${hashIp(ip)}`, 25, 10 * 60 * 1000);
    if (!limit.allowed) {
      return jsonError(
        `Search rate limit reached. Try again in ${limit.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await request.json();
    const { query } = aiExploreRequestSchema.parse(body);

    if (detectPromptInjection(query)) {
      return jsonError("Unsupported query pattern.", 400);
    }

    const data = await getPublicPortfolioData();
    const tokens = query
      .toLowerCase()
      .replace(/[^a-z0-9+.#/-]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    const projectMatches = data.projects
      .map((project) => {
        const matchedTech = project.techStack.filter((tech) =>
          tokens.some((tok) => tech.toLowerCase().includes(tok))
        );
        const textCorpus = [
          project.title,
          project.subtitle || "",
          project.description,
          project.category,
          project.problemStatement || "",
          project.solution || "",
          project.technicalArchitecture || "",
          project.engineeringDecisions || "",
        ].join(" ");
        const textScore = scoreTokens(textCorpus, tokens);
        const totalScore =
          matchedTech.length * 4 +
          textScore * 2 +
          (project.isFeatured ? 1 : 0);

        const reasons: string[] = [];
        if (matchedTech.length > 0) {
          reasons.push(`Uses ${matchedTech.join(", ")}`);
        }
        if (
          project.technicalArchitecture &&
          tokens.some((tok) =>
            project.technicalArchitecture!.toLowerCase().includes(tok)
          )
        ) {
          reasons.push("Architecture matches query concepts");
        }
        if (reasons.length === 0 && textScore > 0) {
          reasons.push("Matches project scope & problem summary");
        }

        return {
          id: project.id,
          slug: project.slug,
          title: project.title,
          category: project.category,
          status: project.status,
          description: project.description,
          techStack: project.techStack,
          repoUrl: project.repoUrl,
          liveUrl: project.liveUrl,
          score: totalScore,
          reasons,
        };
      })
      .filter((m) => m.score > 0 || tokens.length === 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    let githubMatches: Array<{
      id: number;
      name: string;
      description: string | null;
      language: string | null;
      topics: string[];
      htmlUrl: string;
      homepage: string | null;
      reasons: string[];
    }> = [];

    if (data.settings?.githubUsername) {
      const gh = await getGitHubIntelligence(data.settings.githubUsername);
      if (gh.status === "ready") {
        githubMatches = gh.repositories
          .map((repo) => {
            const matchedTopics = repo.topics.filter((t) =>
              tokens.some((tok) => t.toLowerCase().includes(tok))
            );
            const langHit =
              repo.language &&
              tokens.some((tok) => repo.language!.toLowerCase().includes(tok));
            const descHit =
              repo.description &&
              tokens.some((tok) => repo.description!.toLowerCase().includes(tok));
            const nameHit = tokens.some((tok) =>
              repo.name.toLowerCase().includes(tok)
            );
            const score =
              matchedTopics.length * 3 +
              (langHit ? 3 : 0) +
              (descHit ? 2 : 0) +
              (nameHit ? 4 : 0);
            const reasons: string[] = [];
            if (langHit && repo.language) reasons.push(`Language: ${repo.language}`);
            if (matchedTopics.length > 0) {
              reasons.push(`Topics: ${matchedTopics.join(", ")}`);
            }
            if (descHit) reasons.push("Matches repository description");
            return {
              id: repo.id,
              name: repo.name,
              description: repo.description,
              language: repo.language,
              topics: repo.topics,
              htmlUrl: repo.htmlUrl,
              homepage: repo.homepage,
              reasons,
              score,
            };
          })
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
          .map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            language: item.language,
            topics: item.topics,
            htmlUrl: item.htmlUrl,
            homepage: item.homepage,
            reasons: item.reasons,
          }));
      }
    }

    const fallbackSummary =
      projectMatches.length > 0
        ? `Found ${projectMatches.length} matching published portfolio project(s) for "${query}".`
        : githubMatches.length > 0
          ? `No published portfolio database projects matched directly (${data.projects.length} published in CMS), but ${githubMatches.length} synced public GitHub repository(ies) matched.`
          : `No published projects or synced repositories matched "${query}" yet.`;

    const contextSummary = [
      `Published DB Projects Matched (${projectMatches.length}): ${projectMatches
        .map((m) => `${m.title} [${m.techStack.join(", ")}]`)
        .join("; ")}`,
      `Synced GitHub Repos Matched (${githubMatches.length}): ${githubMatches
        .map((r) => `${r.name} [${r.language || "N/A"}]`)
        .join("; ")}`,
    ].join("\n");

    const completion = await generateGroundedCompletion({
      feature: "project-explorer",
      systemPrompt:
        "You summarize verified portfolio project matches in 2 concise factual sentences without inventing any project or detail.",
      messages: [
        {
          role: "user",
          content: `Visitor query: "${query}"\n\nMatches:\n${contextSummary}`,
        },
      ],
      fallbackText: fallbackSummary,
      queryPreview: query,
      ip,
      maxTokens: 220,
    });

    return jsonOk({
      query,
      summary: completion.text,
      mode: completion.mode,
      provider: completion.provider,
      matches: projectMatches,
      githubMatches,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
