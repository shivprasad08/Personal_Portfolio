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

export interface MonthActivity {
  /** YYYY-MM */
  month: string;
  commits: { repo: string; url: string; count: number }[];
  pullRequests: { repo: string; url: string; opened: number; merged: number }[];
  reposCreated: { repo: string; url: string; createdAt: string; language: Language | null }[];
}

export interface GitHubData {
  fetchedAt: string;
  /** Rolling last 12 months. */
  lastYear: ContributionCalendar;
  /** Newest first. */
  years: YearCalendar[];
  /** Opened in the last 12 months. */
  pullRequests: {
    /** Open and merged, most prominent repository first, then newest first. */
    external: PullRequest[];
    /** Same order. Hidden unless the visitor asks for them. */
    externalClosed: PullRequest[];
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
