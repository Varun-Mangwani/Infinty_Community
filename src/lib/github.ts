/**
 * Clean GitHub integration boundary for Infinity Community.
 * Validates repository URLs and exposes display metadata WITHOUT fabricating
 * live GitHub API sync, commits, issues, PRs, or automatic permissions.
 */

export interface ParsedGitHubRepo {
  normalizedUrl: string;
  owner: string;
  repo: string;
  display: string;
}

const GITHUB_SEGMENT = /^[A-Za-z0-9_.-]+$/;

export function parseGitHubRepoUrl(rawUrl: string): ParsedGitHubRepo | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (parsed.hostname !== "github.com" && parsed.hostname !== "www.github.com") {
    return null;
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, "");

  if (!GITHUB_SEGMENT.test(owner) || !GITHUB_SEGMENT.test(repo)) {
    return null;
  }

  return {
    normalizedUrl: `https://github.com/${owner}/${repo}`,
    owner,
    repo,
    display: `${owner}/${repo}`,
  };
}

export function getGitHubIntegrationBoundaryStatus() {
  return {
    appInstalled: false,
    oauthConfigured: Boolean(
      process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
    ),
    webhookConfigured: Boolean(process.env.GITHUB_WEBHOOK_SECRET),
    mode: "local_reference_only" as const,
  };
}
