"use client";

import { type ReactNode, useState } from "react";
import { GitCommitIcon, GitPullRequestIcon, type Icon, RepoIcon } from "@primer/octicons-react";
import Button from "@/components/ui/Button";
import Link from "@/components/ui/Link";
import StateBadge from "@/components/ui/StateBadge";
import type { MonthActivity } from "@/lib/github/types";

const MONTHS_SHOWN = 3;

// Fixed locale and time zone, so the server and the browser render the same text.
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "Asia/Kolkata" });

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const sum = (counts: number[]) => counts.reduce((total, count) => total + count, 0);

function Group({ icon: GroupIcon, title, children }: { icon: Icon; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <GroupIcon size={16} className="mt-1 shrink-0 text-fg-muted" />
      <div className="min-w-0 flex-1">
        <h5 className="text-sm font-semibold text-fg">{title}</h5>
        <ul className="mt-2 space-y-2 text-xs text-fg-muted">{children}</ul>
      </div>
    </div>
  );
}

function Row({ repo, url, children }: { repo: string; url: string; children: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-4">
      <Link href={url} className="truncate">
        {repo}
      </Link>
      <span className="flex shrink-0 items-center gap-2">{children}</span>
    </li>
  );
}

export default function ContributionActivity({ months }: { months: MonthActivity[] }) {
  const [shown, setShown] = useState(MONTHS_SHOWN);

  return (
    <div className="mt-6">
      <h3 className="mb-4 text-sm font-semibold text-fg">Contribution activity</h3>

      <div className="space-y-8">
        {months.slice(0, shown).map(({ month, commits, pullRequests, reposCreated }) => (
          <div key={month} className="space-y-4">
            <h4 className="border-b border-border-muted pb-2 text-xs font-semibold text-fg">
              {monthFormat.format(new Date(`${month}-01T00:00:00Z`))}
            </h4>
            {commits.length > 0 && (
              <Group
                icon={GitCommitIcon}
                title={`Created ${plural(sum(commits.map((c) => c.count)), "commit")} in ${plural(commits.length, "repository", "repositories")}`}
              >
                {commits.map((c) => (
                  <Row key={c.repo} repo={c.repo} url={c.url}>
                    {plural(c.count, "commit")}
                  </Row>
                ))}
              </Group>
            )}
            {reposCreated.length > 0 && (
              <Group icon={RepoIcon} title={`Created ${plural(reposCreated.length, "repository", "repositories")}`}>
                {reposCreated.map((r) => (
                  <Row key={r.repo} repo={r.repo} url={r.url}>
                    {r.language?.name} <span className="font-mono">{dateFormat.format(new Date(r.createdAt))}</span>
                  </Row>
                ))}
              </Group>
            )}
            {pullRequests.length > 0 && (
              <Group
                icon={GitPullRequestIcon}
                title={`Opened ${plural(sum(pullRequests.map((p) => p.opened)), "pull request")} in ${plural(pullRequests.length, "repository", "repositories")}`}
              >
                {pullRequests.map((p) => (
                  <Row key={p.repo} repo={p.repo} url={p.url}>
                    {p.opened} opened
                    {p.merged > 0 && <StateBadge state="merged">{p.merged} merged</StateBadge>}
                  </Row>
                ))}
              </Group>
            )}
          </div>
        ))}
      </div>

      {months.length > MONTHS_SHOWN && (
        <div className="mt-6 flex justify-center">
          <Button onClick={() => setShown(shown < months.length ? shown + MONTHS_SHOWN : MONTHS_SHOWN)}>
            {shown < months.length ? "Show more activity" : "Show less"}
          </Button>
        </div>
      )}
    </div>
  );
}
