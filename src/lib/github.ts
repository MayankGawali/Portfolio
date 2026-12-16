export type GitHubRepo = {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  topics: string[];
  isFork: boolean;
  isFeatured: boolean;
};

export type GitHubContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export type GitHubContributionWeek = {
  days: GitHubContributionDay[];
};

export type GitHubIntelligence = {
  status: "ready" | "unconfigured" | "rate_limited" | "error";
  errorMessage?: string;
  username: string | null;
  authenticated: boolean;
  profile: {
    login: string;
    name: string | null;
    avatarUrl: string;
    bio: string | null;
    htmlUrl: string;
    publicRepos: number;
    followers: number;
    following: number;
    location: string | null;
    company: string | null;
  } | null;
  repositories: GitHubRepo[];
  languages: Array<{ name: string; count: number }>;
  contributions: {
    available: boolean;
    totalLastYear: number;
    weeks: GitHubContributionWeek[];
  };
  rateLimit: {
    remaining: number | null;
    resetAt: string | null;
  };
  fetchedAt: string;
};

type CachedEntry = {
  expiresAt: number;
  data: GitHubIntelligence;
};

const globalCache = globalThis as unknown as {
  __githubCache?: Map<string, CachedEntry>;
};
const githubCache =
  globalCache.__githubCache ?? (globalCache.__githubCache = new Map());

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes

export function invalidateGitHubCache(): void {
  githubCache.clear();
}

function contributionLevel(
  count: number
): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

async function fetchContributionsAndPinned(
  username: string,
  token: string
): Promise<{
  pinnedNames: Set<string>;
  totalLastYear: number;
  weeks: GitHubContributionWeek[];
} | null> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
            }
          }
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "developer-portfolio-app",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        user?: {
          pinnedItems?: { nodes?: Array<{ name?: string }> };
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions?: number;
              weeks?: Array<{
                contributionDays?: Array<{
                  date: string;
                  contributionCount: number;
                }>;
              }>;
            };
          };
        };
      };
    };

    const user = json.data?.user;
    if (!user) return null;

    const pinnedNames = new Set<string>(
      (user.pinnedItems?.nodes ?? [])
        .map((n) => n?.name)
        .filter((n): n is string => Boolean(n))
    );

    const cal = user.contributionsCollection?.contributionCalendar;
    const weeks: GitHubContributionWeek[] = (cal?.weeks ?? []).map((w) => ({
      days: (w.contributionDays ?? []).map((d) => ({
        date: d.date,
        count: d.contributionCount,
        level: contributionLevel(d.contributionCount),
      })),
    }));

    return {
      pinnedNames,
      totalLastYear: cal?.totalContributions ?? 0,
      weeks,
    };
  } catch {
    return null;
  }
}

export async function getGitHubIntelligence(
  configuredUsername?: string | null
): Promise<GitHubIntelligence> {
  const username = (
    configuredUsername?.trim() ||
    process.env.GITHUB_USERNAME?.trim() ||
    ""
  ).replace(/^@/, "");

  const token = process.env.GITHUB_TOKEN?.trim() || "";
  const nowIso = new Date().toISOString();

  if (!username) {
    return {
      status: "unconfigured",
      username: null,
      authenticated: Boolean(token),
      profile: null,
      repositories: [],
      languages: [],
      contributions: { available: false, totalLastYear: 0, weeks: [] },
      rateLimit: { remaining: null, resetAt: null },
      fetchedAt: nowIso,
    };
  }

  const cacheKey = `${username.toLowerCase()}:${token ? "auth" : "anon"}`;
  const cached = githubCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "developer-portfolio-app",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        cache: "no-store",
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(
          username
        )}/repos?sort=updated&per_page=18&type=owner`,
        {
          headers,
          cache: "no-store",
        }
      ),
    ]);

    const remainingHeader = userRes.headers.get("x-ratelimit-remaining");
    const resetHeader = userRes.headers.get("x-ratelimit-reset");
    const rateLimit = {
      remaining: remainingHeader ? Number(remainingHeader) : null,
      resetAt: resetHeader
        ? new Date(Number(resetHeader) * 1000).toISOString()
        : null,
    };

    if (userRes.status === 403 || userRes.status === 429) {
      return {
        status: "rate_limited",
        errorMessage:
          "GitHub API rate limit reached. Configure GITHUB_TOKEN on the server for higher limits.",
        username,
        authenticated: Boolean(token),
        profile: null,
        repositories: [],
        languages: [],
        contributions: { available: false, totalLastYear: 0, weeks: [] },
        rateLimit,
        fetchedAt: nowIso,
      };
    }

    if (!userRes.ok) {
      return {
        status: "error",
        errorMessage: `GitHub user lookup returned status ${userRes.status}.`,
        username,
        authenticated: Boolean(token),
        profile: null,
        repositories: [],
        languages: [],
        contributions: { available: false, totalLastYear: 0, weeks: [] },
        rateLimit,
        fetchedAt: nowIso,
      };
    }

    const userJson = (await userRes.json()) as {
      login: string;
      name: string | null;
      avatar_url: string;
      bio: string | null;
      html_url: string;
      public_repos: number;
      followers: number;
      following: number;
      location: string | null;
      company: string | null;
    };

    const rawRepos = reposRes.ok
      ? ((await reposRes.json()) as Array<{
          id: number;
          name: string;
          full_name: string;
          description: string | null;
          html_url: string;
          homepage: string | null;
          language: string | null;
          stargazers_count: number;
          forks_count: number;
          updated_at: string;
          topics?: string[];
          fork: boolean;
        }>)
      : [];

    const graphqlData = token
      ? await fetchContributionsAndPinned(username, token)
      : null;

    const pinnedNames = graphqlData?.pinnedNames ?? new Set<string>();

    const repositories: GitHubRepo[] = rawRepos
      .filter((r) => !r.fork)
      .map((r) => ({
        id: r.id,
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        htmlUrl: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stargazersCount: r.stargazers_count,
        forksCount: r.forks_count,
        updatedAt: r.updated_at,
        topics: r.topics ?? [],
        isFork: r.fork,
        isFeatured: pinnedNames.has(r.name),
      }))
      .sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        if (b.stargazersCount !== a.stargazersCount) {
          return b.stargazersCount - a.stargazersCount;
        }
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      })
      .slice(0, 9);

    const langCount = new Map<string, number>();
    for (const repo of rawRepos) {
      if (!repo.fork && repo.language) {
        langCount.set(repo.language, (langCount.get(repo.language) ?? 0) + 1);
      }
    }
    const languages = Array.from(langCount.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const result: GitHubIntelligence = {
      status: "ready",
      username,
      authenticated: Boolean(token),
      profile: {
        login: userJson.login,
        name: userJson.name,
        avatarUrl: userJson.avatar_url,
        bio: userJson.bio,
        htmlUrl: userJson.html_url,
        publicRepos: userJson.public_repos,
        followers: userJson.followers,
        following: userJson.following,
        location: userJson.location,
        company: userJson.company,
      },
      repositories,
      languages,
      contributions: graphqlData
        ? {
            available: true,
            totalLastYear: graphqlData.totalLastYear,
            weeks: graphqlData.weeks,
          }
        : { available: false, totalLastYear: 0, weeks: [] },
      rateLimit,
      fetchedAt: nowIso,
    };

    githubCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: result,
    });

    return result;
  } catch (err) {
    return {
      status: "error",
      errorMessage:
        err instanceof Error
          ? err.message
          : "Unable to connect to GitHub API.",
      username,
      authenticated: Boolean(token),
      profile: null,
      repositories: [],
      languages: [],
      contributions: { available: false, totalLastYear: 0, weeks: [] },
      rateLimit: { remaining: null, resetAt: null },
      fetchedAt: nowIso,
    };
  }
}
