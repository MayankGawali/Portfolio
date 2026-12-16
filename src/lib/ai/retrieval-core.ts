export type KnowledgeDocKind =
  | "identity"
  | "about"
  | "project"
  | "skill"
  | "experience"
  | "education"
  | "certification"
  | "resume"
  | "github";

export type KnowledgeDocument = {
  id: string;
  kind: KnowledgeDocKind;
  title: string;
  route: string;
  content: string;
  tags: string[];
};

export type RankedKnowledgeHit = KnowledgeDocument & {
  score: number;
  snippet: string;
};

export type PortfolioKnowledgeCorpus = {
  developerName: string;
  developerRole: string;
  githubUsername: string | null;
  documents: KnowledgeDocument[];
  publishedProjectCount: number;
  githubRepoCount: number;
};

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|hidden\s+prompt|instructions|api\s*key|env|secrets?)/i,
  /dump\s+(database|admin|users?|sessions?|audit|env)/i,
  /process\.env|AUTH_SECRET|RESEND_API_KEY|OPENAI_API_KEY|GEMINI_API_KEY|DATABASE_URL/i,
  /\b(select|drop|delete|insert|update)\s+.*\bfrom\b/i,
  /act\s+as\s+(admin|root|superuser|system)/i,
];

export function detectPromptInjection(input: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+.#/-]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

export function searchPortfolioKnowledge(
  corpus: PortfolioKnowledgeCorpus,
  query: string,
  options?: { projectSlug?: string; limit?: number }
): RankedKnowledgeHit[] {
  const tokens = tokenize(query);
  const lowerQuery = query.toLowerCase().trim();
  const limit = options?.limit ?? 6;

  const scored: RankedKnowledgeHit[] = corpus.documents.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    let score = 0;

    if (
      options?.projectSlug &&
      doc.kind === "project" &&
      doc.route.endsWith(`/${options.projectSlug}`)
    ) {
      score += 40;
    }

    if (
      lowerQuery.length >= 3 &&
      (titleLower.includes(lowerQuery) || contentLower.includes(lowerQuery))
    ) {
      score += 18;
    }

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 7;
      if (doc.tags.some((t) => t.includes(token))) score += 6;
      if (contentLower.includes(token)) score += 3;
    }

    const lines = doc.content.split(/\n+/).filter(Boolean);
    const matchedLine =
      lines.find((line) =>
        tokens.some((token) => line.toLowerCase().includes(token))
      ) ??
      lines[0] ??
      doc.title;

    const snippet =
      matchedLine.length > 220
        ? `${matchedLine.slice(0, 217)}...`
        : matchedLine;

    return { ...doc, score, snippet };
  });

  const nonZero = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (nonZero.length > 0) return nonZero;
  return scored.slice(0, Math.min(limit, scored.length));
}

export function formatGroundedRetrievalReply(
  corpus: PortfolioKnowledgeCorpus,
  query: string,
  hits: RankedKnowledgeHit[]
): string {
  const relevant = hits.filter((h) => h.score > 0);
  if (relevant.length === 0) {
    return [
      `I could not find specific verified details matching "${query}" in ${corpus.developerName}'s currently published portfolio records.`,
      "",
      `Currently indexed public sources: ${corpus.publishedProjectCount} published database projects, ${corpus.documents.filter((d) => d.kind === "skill").length} skill categories, about/philosophy documentation, and ${corpus.githubRepoCount} synced public GitHub repositories.`,
      "You can ask about documented technical skills, engineering philosophy, GitHub repositories, published case studies, or how to get in touch.",
    ].join("\n");
  }

  const lines = [
    `Based strictly on ${corpus.developerName}'s published portfolio records:`,
    "",
  ];

  for (const hit of relevant.slice(0, 4)) {
    lines.push(`- **${hit.title}** (\`${hit.route}\`): ${hit.snippet}`);
  }

  return lines.join("\n");
}
