import Box from "@/components/ui/Box";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import StateBadge from "@/components/ui/StateBadge";
import { TIME_ZONE } from "@/content/github";
import type { PullRequest } from "@/lib/github/types";

const STATES = { OPEN: "open", MERGED: "merged", CLOSED: "closed" } as const;

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: TIME_ZONE.name });

/** Pull requests to other people's repositories, each with its real state. */
export default function OpenSource({ pullRequests }: { pullRequests: PullRequest[] }) {
  if (pullRequests.length === 0) return null;

  return (
    <section id="open-source" aria-label="Open source">
      <SectionHeading>Open source</SectionHeading>
      <Box>
        <ul className="space-y-4">
          {pullRequests.map((pr) => (
            <li key={pr.url} className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold break-words">
                  <Link href={pr.url}>{pr.title}</Link>
                </h3>
                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-fg-muted">
                  <span>
                    {pr.repo}#{pr.number}
                  </span>
                  <span>{dateFormat.format(new Date(pr.createdAt))}</span>
                  <span>
                    <span className="text-success">+{pr.additions}</span>{" "}
                    <span className="text-danger">-{pr.deletions}</span>
                  </span>
                </p>
              </div>
              <StateBadge state={STATES[pr.state]} />
            </li>
          ))}
        </ul>
      </Box>
    </section>
  );
}
