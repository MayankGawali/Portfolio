import { jsonError, jsonOk } from "@/lib/api-utils";
import { getGitHubIntelligence } from "@/lib/github";
import { getPublicSiteSettings } from "@/lib/portfolio-data";

export async function GET() {
  try {
    const settings = await getPublicSiteSettings();
    const data = await getGitHubIntelligence(settings?.githubUsername);
    return jsonOk(data);
  } catch (err) {
    return jsonError(
      err instanceof Error ? err.message : "Failed to load GitHub data.",
      500
    );
  }
}
