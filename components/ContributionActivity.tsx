"use client";

import { useEffect, useRef, useState } from "react";
import {
  GitCommitIcon,
  GitMergeIcon,
  GitPullRequestClosedIcon,
  GitPullRequestIcon,
  RepoIcon,
} from "@primer/octicons-react";
import Button from "@/components/ui/Button";
import LanguageDot from "@/components/ui/LanguageDot";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import StateBadge from "@/components/ui/StateBadge";
import TimelineItem from "@/components/ui/TimelineItem";
import type { MonthActivity } from "@/lib/github/types";

const MONTHS_PER_STEP = 2;

const STATES = {
  OPEN: { label: "Open", Icon: GitPullRequestIcon, className: "text-success" },
  MERGED: { label: "Merged", Icon: GitMergeIcon, className: "text-done" },
  CLOSED: { label: "Closed", Icon: GitPullRequestClosedIcon, className: "text-danger" },
};

// Fixed locale and time zone, so the server and the browser render the same text.
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "Asia/Kolkata" });

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const repositories = (count: number) => plural(count, "repository", "repositories");
const sum = (counts: number[]) => counts.reduce((total, count) => total + count, 0);

function Commits({ commits }: Pick<MonthActivity, "commits">) {
  const most = Math.max(...commits.map((c) => c.count));
  return (
    <TimelineItem icon={GitCommitIcon}>
      <h4 className="text-sm text-fg">
        Created {plural(sum(commits.map((c) => c.count)), "commit")} in {repositories(commits.length)}
      </h4>
      <ul className="mt-2 space-y-2 text-xs text-fg-muted">
        {commits.map(({ repo, url, count }) => (
          <li key={repo} className="flex items-center justify-between gap-4">
            <span className="flex min-w-0 flex-wrap gap-x-2">
              <Link href={url} className="break-words">
                {repo}
              </Link>
              <span className="font-mono">{plural(count, "commit")}</span>
            </span>
            <span aria-hidden className="w-20 shrink-0 sm:w-32">
              <span className="block h-2 rounded-pill bg-graph-3" style={{ width: `${(count / most) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </TimelineItem>
  );
}

function PullRequests({ pullRequests }: Pick<MonthActivity, "pullRequests">) {
  return (
    <TimelineItem icon={GitPullRequestIcon}>
      <h4 className="text-sm text-fg">
        Opened {plural(sum(pullRequests.map((p) => p.opened.length)), "pull request")} in{" "}
        {repositories(pullRequests.length)}
      </h4>
      <ul className="mt-2 space-y-3 text-xs text-fg-muted">
        {pullRequests.map(({ repo, url, opened }) => {
          const merged = opened.filter((pr) => pr.state === "MERGED").length;
          return (
            <li key={repo}>
              <div className="flex items-center justify-between gap-4">
                <Link href={url} className="min-w-0 break-words">
                  {repo}
                </Link>
                {merged > 0 && <StateBadge state="merged">{merged} merged</StateBadge>}
              </div>
              <details className="disclosure group">
                <summary className="w-fit cursor-pointer py-1 transition-colors hover:text-accent">
                  <span className="group-open:hidden">Show</span>
                  <span className="hidden group-open:inline">Hide</span> {plural(opened.length, "pull request")}
                </summary>
                <ul className="mt-1 space-y-2">
                  {opened.map((pr) => {
                    const { label, Icon, className } = STATES[pr.state];
                    return (
                      <li key={pr.url} className="flex items-start gap-2">
                        <Icon size={12} aria-label={label} data-tooltip="" className={`mt-1 shrink-0 ${className}`} />
                        <span className="min-w-0 break-words">
                          <Link href={pr.url}>{pr.title}</Link> #{pr.number}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </TimelineItem>
  );
}

function CreatedRepositories({ reposCreated }: Pick<MonthActivity, "reposCreated">) {
  return (
    <TimelineItem icon={RepoIcon}>
      <h4 className="text-sm text-fg">Created {repositories(reposCreated.length)}</h4>
      <ul className="mt-2 space-y-2 text-xs text-fg-muted">
        {reposCreated.map(({ repo, url, createdAt, language }) => (
          <li key={repo} className="flex items-center justify-between gap-4">
            <Link href={url} className="min-w-0 break-words">
              {repo}
            </Link>
            <span className="flex shrink-0 items-center gap-3">
              {language && <LanguageDot language={language} />}
              <span>{dateFormat.format(new Date(createdAt))}</span>
            </span>
          </li>
        ))}
      </ul>
    </TimelineItem>
  );
}

interface ContributionActivityProps {
  months: MonthActivity[];
  /** Where the rest can be seen without JavaScript. */
  profileUrl: string;
}

export default function ContributionActivity({ months, profileUrl }: ContributionActivityProps) {
  const [shown, setShown] = useState(MONTHS_PER_STEP);
  /** The first month that the button added. It gets the focus, as the button disappears after the last ones. */
  const added = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (shown > MONTHS_PER_STEP) added.current?.focus({ preventScroll: true });
  }, [shown]);

  return (
    <section id="contribution-activity" aria-label="Contribution activity">
      <SectionHeading>Contribution activity</SectionHeading>

      <div className="space-y-6">
        {months.slice(0, shown).map(({ month, commits, pullRequests, reposCreated }, i) => (
          <div key={month} className={i >= MONTHS_PER_STEP ? "reveal" : undefined}>
            <div>
              <h3
                ref={i === shown - MONTHS_PER_STEP ? added : undefined}
                tabIndex={i >= MONTHS_PER_STEP ? -1 : undefined}
                className="mb-4 text-xs font-semibold text-fg"
              >
                {monthFormat.format(new Date(`${month}-01`))}
              </h3>
              <ul>
                {commits.length > 0 && <Commits commits={commits} />}
                {reposCreated.length > 0 && <CreatedRepositories reposCreated={reposCreated} />}
                {pullRequests.length > 0 && <PullRequests pullRequests={pullRequests} />}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {shown < months.length && (
        <>
          <Button onClick={() => setShown(shown + MONTHS_PER_STEP)} className="mt-4 w-full noscript:hidden">
            Show more activity
          </Button>
          <noscript>
            <p className="mt-4 text-sm">
              <a href={profileUrl} className="text-accent hover:underline">
                Earlier activity on GitHub
              </a>
            </p>
          </noscript>
        </>
      )}
    </section>
  );
}
