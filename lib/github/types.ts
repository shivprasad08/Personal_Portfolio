// Shapes of the public GitHub data used by the site. Safe to import anywhere.

export type PullRequestState = "OPEN" | "MERGED" | "CLOSED";

/** 0 is no contributions, 4 is the busiest. */
export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

/** One entry per consecutive day, starting at `start`. Arrays keep the page payload small. */
export interface ContributionCalendar {
  /** First day, as YYYY-MM-DD. */
  start: string;
  total: number;
  counts: number[];
  levels: ContributionLevel[];
}

export interface YearCalendar extends ContributionCalendar {
  year: number;
}

export interface PullRequest {
  title: string;
  number: number;
  url: string;
  state: PullRequestState;
  createdAt: string;
  mergedAt: string | null;
  additions: number;
  deletions: number;
  comments: number;
  /** owner/name */
  repo: string;
  isOwnRepo: boolean;
}

export interface Language {
  name: string;
  color: string | null;
}

export interface Repository {
  name: string;
  url: string;
  description: string | null;
  primaryLanguage: Language | null;
  stars: number;
  forks: number;
  pushedAt: string | null;
  homepageUrl: string | null;
  topics: string[];
  /** Always false: private repositories are dropped when the data is fetched. */
  isPrivate: false;
}

export interface LanguageShare extends Language {
  bytes: number;
  /** Share of all counted bytes, 0 to 100. */
  percent: number;
}

/** Activity in my own repositories. */
export interface MonthActivity {
  /** YYYY-MM */
  month: string;
  commits: { repo: string; url: string; count: number }[];
  /** Opened in this month; `opened` is newest first. */
  pullRequests: { repo: string; url: string; opened: Pick<PullRequest, "title" | "number" | "url" | "state">[] }[];
  reposCreated: { repo: string; url: string; createdAt: string; language: Language | null }[];
}

/** A commit on the default branch of one of my repositories. */
export interface Commit {
  /** Repository name without the owner. */
  repo: string;
  /** First line of the message. */
  message: string;
  url: string;
  committedAt: string;
}

export interface GitHubData {
  fetchedAt: string;
  latestCommit: Commit | null;
  /** Rolling last 12 months. */
  lastYear: ContributionCalendar;
  /** Newest first. */
  years: YearCalendar[];
  /** Opened in the last 12 months. */
  pullRequests: {
    /** In display order, without the ones excluded in content/github.ts. */
    external: PullRequest[];
    /** Newest first. */
    own: PullRequest[];
  };
  /** The repositories named in content/projects.ts. */
  projectRepos: Repository[];
  /** Across the repositories in content/projects.ts, largest first. */
  languages: LanguageShare[];
  /** Newest first; months without activity are left out. */
  activity: MonthActivity[];
}
