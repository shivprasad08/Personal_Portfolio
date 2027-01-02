// Fetches and shapes the GitHub data. Shared by ./index.ts and scripts/github-snapshot.mts,
// so imports are relative and keep their .ts extension for Node.

import {
  excludedExternalRepos,
  FIRST_YEAR,
  firstExternalRepo,
  GITHUB_USERNAME,
  hiddenExternalPRs,
  IGNORED_REPOS,
  latestActivityExcludedRepos,
  TIME_ZONE,
} from "../../content/github.ts";
import { projects } from "../../content/projects.ts";
import { graphql } from "./client.ts";
import type {
  Commit,
  ContributionCalendar,
  ContributionLevel,
  GitHubData,
  Language,
  LanguageShare,
  MonthActivity,
  PullRequest,
  PullRequestState,
  Repository,
  YearCalendar,
} from "./types.ts";

const PAGE_SIZE = 100;

// ---------- Raw API shapes ----------

interface RepoRef {
  name: string;
  nameWithOwner: string;
  url: string;
  visibility: "PUBLIC" | "PRIVATE" | "INTERNAL";
  isFork: boolean;
  owner: { login: string };
}
const REPO_REF = "name nameWithOwner url visibility isFork owner { login }";

interface Page<T> {
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  nodes: (T | null)[];
}

interface RawPullRequest {
  title: string;
  number: number;
  url: string;
  state: PullRequestState;
  createdAt: string;
  mergedAt: string | null;
  additions: number;
  deletions: number;
  comments: { totalCount: number };
  repository: RepoRef | null;
}
type PublicPullRequest = RawPullRequest & { repository: RepoRef };

interface RawRepository extends RepoRef {
  description: string | null;
  primaryLanguage: Language | null;
  stargazerCount: number;
  forkCount: number;
  createdAt: string;
  pushedAt: string | null;
  homepageUrl: string | null;
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  languages: { edges: { size: number; node: Language }[] };
}

type RawLevel = "NONE" | "FIRST_QUARTILE" | "SECOND_QUARTILE" | "THIRD_QUARTILE" | "FOURTH_QUARTILE";
interface RawCalendar {
  contributionCalendar: {
    weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: RawLevel }[] }[];
  };
}
const LEVELS: Record<RawLevel, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

interface Contribution {
  occurredAt: string;
}
interface Connection<T> {
  totalCount: number;
  nodes: (T | null)[];
}
interface RawMonth {
  commitContributionsByRepository: {
    repository: RepoRef | null;
    contributions: { nodes: (Contribution & { commitCount: number })[] };
  }[];
  repositoryContributions: Connection<Contribution & { repository: RepoRef | null }>;
  issueContributions: Connection<Contribution & { issue: { repository: RepoRef | null } | null }>;
  pullRequestContributions: Connection<Contribution & { pullRequest: { repository: RepoRef | null } | null }>;
  pullRequestReviewContributions: Connection<
    Contribution & { pullRequestReview: { repository: RepoRef | null } | null }
  >;
}
interface Month {
  /** YYYY-MM */
  month: string;
  data: RawMonth;
}

// ---------- Helpers ----------

const isPublic = (repo: RepoRef | null | undefined): repo is RepoRef => repo?.visibility === "PUBLIC";
const isOwn = (repo: RepoRef) => repo.owner.login.toLowerCase() === GITHUB_USERNAME.toLowerCase();

function nameMatcher(names: string[]) {
  const patterns = names.map(
    (name) => new RegExp(`^${name.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*")}$`, "i")
  );
  return (repo: RepoRef) => patterns.some((pattern) => pattern.test(repo.name));
}
const isIgnored = nameMatcher(IGNORED_REPOS);
const isLeftOutOfLatest = nameMatcher(latestActivityExcludedRepos);

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE.name,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
/** Local day as YYYY-MM-DD. */
const toDay = (time: string | Date) => dayFormat.format(new Date(time));

const range = (from: string, to: string) =>
  `from: "${from}T00:00:00${TIME_ZONE.offset}", to: "${to}T23:59:59${TIME_ZONE.offset}"`;

/** Loads every page of one of the user's lists, or stops early once `isDone` says so. */
async function fetchAll<T>(field: string, args: string, selection: string, isDone?: (last: T) => boolean) {
  const all: T[] = [];
  let after = "";
  for (;;) {
    const data: { user: Record<string, Page<T>> } = await graphql(`{
      user(login: "${GITHUB_USERNAME}") {
        ${field}(first: ${PAGE_SIZE}, ${args}${after}) {
          pageInfo { hasNextPage endCursor }
          nodes { ${selection} }
        }
      }
    }`);
    const { nodes, pageInfo } = data.user[field];
    for (const node of nodes) if (node !== null) all.push(node);
    const last = all.at(-1);
    if (!pageInfo.hasNextPage || (last && isDone?.(last))) return all;
    after = `, after: "${pageInfo.endCursor}"`;
  }
}

// ---------- Queries ----------

async function fetchRepositories() {
  const repos = await fetchAll<RawRepository>(
    "repositories",
    "ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: CREATED_AT, direction: DESC }",
    `${REPO_REF} description primaryLanguage { name color } stargazerCount forkCount createdAt pushedAt homepageUrl
     repositoryTopics(first: 20) { nodes { topic { name } } }
     languages(first: 50) { edges { size node { name color } } }`
  );
  return repos.filter(isPublic);
}

/** Pull requests to public repositories, without those opened only against my own forks. */
async function fetchPullRequests() {
  const all = await fetchAll<RawPullRequest>(
    "pullRequests",
    "orderBy: { field: CREATED_AT, direction: DESC }",
    `title number url state createdAt mergedAt additions deletions comments { totalCount }
     repository { ${REPO_REF} }`,
    (last) => toDay(last.createdAt) < `${FIRST_YEAR}-01-01`
  );
  return all.filter(
    (pr): pr is PublicPullRequest => isPublic(pr.repository) && !(pr.repository.isFork && isOwn(pr.repository))
  );
}

async function fetchCalendars(years: number[]) {
  const selection = "contributionCalendar { weeks { contributionDays { date contributionCount contributionLevel } } }";
  const { user } = await graphql<{
    user: { id: string; createdAt: string; lastYear: RawCalendar } & Record<`y${number}`, RawCalendar>;
  }>(`{
    user(login: "${GITHUB_USERNAME}") {
      id
      createdAt
      lastYear: contributionsCollection { ${selection} }
      ${years
        .map((y) => `y${y}: contributionsCollection(${range(`${y}-01-01`, `${y}-12-31`)}) { ${selection} }`)
        .join("\n")}
    }
  }`);
  return user;
}

/** My newest public commit that isn't a merge, looked up in the repositories pushed to most recently. */
async function fetchLatestCommit(authorId: string): Promise<Commit | null> {
  interface RawCommit {
    messageHeadline: string;
    url: string;
    committedDate: string;
    parents: { totalCount: number };
  }
  const { user } = await graphql<{
    user: {
      repositories: {
        nodes: (RepoRef & { defaultBranchRef: { target: { history?: { nodes: RawCommit[] } } } | null })[];
      };
    };
  }>(`{
    user(login: "${GITHUB_USERNAME}") {
      repositories(first: 20, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
        nodes {
          ${REPO_REF}
          defaultBranchRef { target { ... on Commit {
            history(first: 20, author: { id: "${authorId}" }) { nodes { messageHeadline url committedDate parents { totalCount } } }
          } } }
        }
      }
    }
  }`);
  return (
    user.repositories.nodes
      .filter((repo) => isPublic(repo) && !isIgnored(repo) && !isLeftOutOfLatest(repo))
      .flatMap((repo) =>
        (repo.defaultBranchRef?.target.history?.nodes ?? [])
          .filter((commit) => commit.parents.totalCount <= 1)
          .map((commit) => ({
            repo: repo.name,
            message: commit.messageHeadline,
            url: commit.url,
            committedAt: commit.committedDate,
          }))
      )
      .sort((a, b) => Date.parse(b.committedAt) - Date.parse(a.committedAt))[0] ?? null
  );
}

/** Every contribution of one year, month by month. */
async function fetchMonths(year: number, today: string): Promise<Month[]> {
  const months = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`).filter(
    (month) => month <= today.slice(0, 7)
  );
  const repo = `repository { ${REPO_REF} }`;
  const list = (type: string, selection: string) =>
    `${type}(first: 100) { totalCount nodes { occurredAt ${selection} } }`;
  const { user } = await graphql<{ user: Record<string, RawMonth> }>(`{
    user(login: "${GITHUB_USERNAME}") {
      ${months
        .map((month, i) => {
          const lastDay = new Date(Date.UTC(year, i + 1, 0)).getUTCDate();
          return `m${i}: contributionsCollection(${range(`${month}-01`, `${month}-${lastDay}`)}) {
            commitContributionsByRepository(maxRepositories: 100) {
              ${repo}
              contributions(first: 100) { nodes { occurredAt commitCount } }
            }
            ${list("repositoryContributions", repo)}
            ${list("issueContributions", `issue { ${repo} }`)}
            ${list("pullRequestContributions", `pullRequest { ${repo} }`)}
            ${list("pullRequestReviewContributions", `pullRequestReview { ${repo} }`)}
          }`;
        })
        .join("\n")}
    }
  }`);
  return months.map((month, i) => ({ month, data: user[`m${i}`] }));
}

// ---------- Shaping ----------

/**
 * Contributions per day, counting public repositories only.
 *
 * GitHub's own calendar can't be used for the counts: with the owner's token it includes private
 * contributions, and nothing in the response says so.
 */
function countPublicDays(months: Month[], joinedAt: string) {
  const days = new Map<string, number>();
  const add = (time: string, count = 1) => {
    const day = toDay(time);
    days.set(day, (days.get(day) ?? 0) + count);
  };

  add(joinedAt); // GitHub counts joining as a contribution
  for (const { month, data } of months) {
    for (const { repository, contributions } of data.commitContributionsByRepository) {
      if (isPublic(repository)) contributions.nodes.forEach((c) => add(c.occurredAt, c.commitCount));
    }
    const count = <T extends Contribution>(list: Connection<T>, repoOf: (node: T) => RepoRef | null | undefined) => {
      if (list.totalCount > list.nodes.length) {
        console.warn(`[github] ${month}: counted only ${list.nodes.length} of ${list.totalCount} contributions of one type`);
      }
      for (const node of list.nodes) if (node && isPublic(repoOf(node))) add(node.occurredAt);
    };
    count(data.repositoryContributions, (c) => c.repository);
    count(data.issueContributions, (c) => c.issue?.repository);
    count(data.pullRequestContributions, (c) => c.pullRequest?.repository);
    count(data.pullRequestReviewContributions, (c) => c.pullRequestReview?.repository);
  }
  return days;
}

/** Takes the dates and colour thresholds from GitHub's calendar and the counts from `publicDays`. */
function toCalendar(raw: RawCalendar, publicDays: Map<string, number>): ContributionCalendar {
  const days = raw.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
  const levelFor = (count: number): ContributionLevel => {
    let level: ContributionLevel = count > 0 ? 1 : 0;
    for (const day of days) {
      const candidate = LEVELS[day.contributionLevel];
      if (day.contributionCount <= count && candidate > level) level = candidate;
    }
    return level;
  };
  const counts = days.map((day) => publicDays.get(day.date) ?? 0);
  return {
    start: days[0].date,
    total: counts.reduce((sum, count) => sum + count, 0),
    counts,
    levels: counts.map(levelFor),
  };
}

const toPullRequest = (pr: PublicPullRequest): PullRequest => ({
  title: pr.title,
  number: pr.number,
  url: pr.url,
  state: pr.state,
  createdAt: pr.createdAt,
  mergedAt: pr.mergedAt,
  additions: pr.additions,
  deletions: pr.deletions,
  comments: pr.comments.totalCount,
  repo: pr.repository.nameWithOwner,
  isOwnRepo: isOwn(pr.repository),
});

const toRepository = (repo: RawRepository): Repository => ({
  name: repo.name,
  url: repo.url,
  description: repo.description,
  primaryLanguage: repo.primaryLanguage,
  stars: repo.stargazerCount,
  forks: repo.forkCount,
  pushedAt: repo.pushedAt,
  homepageUrl: repo.homepageUrl || null,
  topics: repo.repositoryTopics.nodes.map((node) => node.topic.name),
  isPrivate: false,
});

const isProject = (repo: RawRepository) => projects.some((p) => p.repo === repo.name);
const toProjectRepos = (repos: RawRepository[]) => repos.filter(isProject).map(toRepository);

const includesName = (list: string[], name: string) =>
  list.some((entry) => entry.toLowerCase() === name.toLowerCase());

/** `pullRequests` must be newest first; the sort only moves `firstExternalRepo` to the top. */
function groupPullRequests(pullRequests: PullRequest[]): GitHubData["pullRequests"] {
  const isFirst = (pr: PullRequest) => Number(pr.repo === firstExternalRepo);
  return {
    external: pullRequests
      .filter(
        (pr) =>
          !pr.isOwnRepo &&
          !includesName(excludedExternalRepos, pr.repo) &&
          !includesName(hiddenExternalPRs, `${pr.repo}#${pr.number}`)
      )
      .sort((a, b) => isFirst(b) - isFirst(a)),
    own: pullRequests.filter((pr) => pr.isOwnRepo),
  };
}

function toLanguages(repos: RawRepository[]): LanguageShare[] {
  const totals = new Map<string, { color: string | null; bytes: number }>();
  for (const repo of repos) {
    for (const { size, node } of repo.languages.edges) {
      totals.set(node.name, { color: node.color, bytes: (totals.get(node.name)?.bytes ?? 0) + size });
    }
  }
  const all = [...totals.values()].reduce((sum, { bytes }) => sum + bytes, 0);
  return [...totals]
    .map(([name, { color, bytes }]) => ({ name, color, bytes, percent: Math.round((bytes / all) * 1000) / 10 }))
    .sort((a, b) => b.bytes - a.bytes);
}

/** Monthly activity in my own repositories, without the ignored ones. */
function toActivity(months: Month[], pullRequests: PublicPullRequest[], repos: RawRepository[]): MonthActivity[] {
  const isListed = (repo: RepoRef) => isOwn(repo) && !isIgnored(repo);
  return months
    .map(({ month, data }) => {
      const inMonth = (time: string) => toDay(time).startsWith(month);

      const commits = data.commitContributionsByRepository
        .flatMap(({ repository, contributions }) => {
          if (!isPublic(repository) || !isListed(repository)) return [];
          const count = contributions.nodes.reduce((sum, c) => sum + c.commitCount, 0);
          return [{ repo: repository.nameWithOwner, url: repository.url, count }];
        })
        .sort((a, b) => b.count - a.count);

      const prsByRepo = new Map<string, MonthActivity["pullRequests"][number]>();
      for (const pr of pullRequests) {
        if (!inMonth(pr.createdAt) || !isListed(pr.repository)) continue;
        const { nameWithOwner: repo, url } = pr.repository;
        const entry = prsByRepo.get(repo) ?? { repo, url, opened: [] };
        entry.opened.push({ title: pr.title, number: pr.number, url: pr.url, state: pr.state });
        prsByRepo.set(repo, entry);
      }

      const reposCreated = repos
        .filter((repo) => !repo.isFork && isListed(repo) && inMonth(repo.createdAt))
        .map((repo) => ({
          repo: repo.nameWithOwner,
          url: repo.url,
          createdAt: repo.createdAt,
          language: repo.primaryLanguage,
        }));

      return {
        month,
        commits,
        pullRequests: [...prsByRepo.values()].sort((a, b) => b.opened.length - a.opened.length),
        reposCreated,
      };
    })
    .filter((m) => m.commits.length + m.pullRequests.length + m.reposCreated.length > 0)
    .reverse();
}

// ---------- Entry point ----------

/** Fetches everything from GitHub. Throws if any part fails or looks incomplete. */
export async function fetchGitHubData(now = new Date()): Promise<GitHubData> {
  const today = toDay(now);
  const currentYear = Number(today.slice(0, 4));
  const years = Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

  const [calendars, monthsByYear, repos, pullRequests] = await Promise.all([
    fetchCalendars(years),
    Promise.all(years.map((year) => fetchMonths(year, today))),
    fetchRepositories(),
    fetchPullRequests(),
  ]);

  const latestCommit = await fetchLatestCommit(calendars.id);

  const months = monthsByYear.flat();
  const publicDays = countPublicDays(months, calendars.createdAt);
  const lastYear = toCalendar(calendars.lastYear, publicDays);
  const recent = pullRequests.filter((pr) => toDay(pr.createdAt) >= lastYear.start).map(toPullRequest);

  const data: GitHubData = {
    fetchedAt: now.toISOString(),
    latestCommit,
    lastYear,
    years: years
      .map((year): YearCalendar => ({ year, ...toCalendar(calendars[`y${year}`], publicDays) }))
      .reverse(),
    pullRequests: groupPullRequests(recent),
    projectRepos: toProjectRepos(repos),
    languages: toLanguages(repos.filter(isProject)),
    activity: toActivity(months, pullRequests, repos),
  };
  if (data.lastYear.total === 0 || !data.languages.length || !data.activity.length) {
    throw new Error("GitHub returned incomplete data");
  }
  return data;
}

/** The repositories named in content/projects.ts, straight from GitHub. */
export const fetchProjectRepos = async () => toProjectRepos(await fetchRepositories());

/** Names from content/projects.ts that aren't public repositories of mine, by exact name. */
export const findMissingProjects = (repos: Repository[]) =>
  projects.filter((p) => !repos.some((repo) => repo.name === p.repo)).map((p) => p.repo);
