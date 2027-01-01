import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";
import { FIRST_YEAR, IGNORED_REPOS, TIME_ZONE } from "@/content/github";
import { type Project, projects } from "@/content/projects";
import snapshot from "@/data/github-snapshot.json";
import { fetchGitHubData, fetchProjectRepos, findMissingProjects } from "./fetch";
import type { GitHubData, Repository } from "./types";

const SIX_HOURS = 21_600;
const TEN_MINUTES = 600;
/** Raise this when the shape of GitHubData changes, so old cache entries aren't reused. */
const CACHE_VERSION = "1";

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

// Errors are never cached. If a refresh fails, Next.js keeps serving the last good result.
const fetchCached = unstable_cache(
  () => fetchGitHubData(),
  [
    "github-data",
    CACHE_VERSION,
    JSON.stringify([projects.map((p) => p.repo), FIRST_YEAR, IGNORED_REPOS, TIME_ZONE]),
  ],
  { revalidate: SIX_HOURS }
);

// Builds may reuse recent data, but always ask GitHub whether the projects are still public.
const fetchProjectReposForBuild = unstable_cache(() => fetchProjectRepos(), ["github-projects", `${Date.now()}`], {
  revalidate: SIX_HOURS,
});

// The value is irrelevant: calling this makes the page retry after ten minutes, not six hours.
const retrySoon = unstable_cache(async () => true, ["github-retry"], { revalidate: TEN_MINUTES });

/** Public GitHub data, or the committed snapshot if GitHub can't be reached. */
export const getGitHubData = cache(async (): Promise<GitHubData> => {
  try {
    return await fetchCached();
  } catch (error) {
    console.warn(
      `[github] Using data/github-snapshot.json from ${snapshot.fetchedAt}:`,
      error instanceof Error ? error.message : error
    );
    await retrySoon();
    return snapshot as GitHubData;
  }
});

export type ProjectWithRepo = Project & { github: Repository };

/**
 * Projects in display order with their GitHub data. A project without a public repository fails
 * the build; on the live site it is left out, so a broken link is never shown.
 */
export async function getProjects(): Promise<ProjectWithRepo[]> {
  const { projectRepos: latestRepos } = await getGitHubData();
  const projectRepos = isBuild ? await fetchProjectReposForBuild().catch(() => latestRepos) : latestRepos;
  const missing = findMissingProjects(projectRepos);
  if (missing.length > 0) {
    const message =
      `content/projects.ts lists repositories that don't exist or aren't public: ${missing.join(", ")}. ` +
      "Names must match GitHub exactly. If you just added one and GitHub is unreachable, run `npm run snapshot:github`.";
    if (isBuild || process.env.NODE_ENV !== "production") throw new Error(message);
    console.error(`[github] ${message}`);
  }
  return projects
    .flatMap((project) => {
      const github = projectRepos.find((repo) => repo.name === project.repo);
      return github ? [{ ...project, github }] : [];
    })
    .sort((a, b) => a.order - b.order);
}
