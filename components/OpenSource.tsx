import Box from "@/components/ui/Box";
import Link from "@/components/ui/Link";
import SectionHeading from "@/components/ui/SectionHeading";
import StateBadge from "@/components/ui/StateBadge";
import { formatDate } from "@/lib/format";
import type { PullRequest } from "@/lib/github/types";

const STATES = { OPEN: "open", MERGED: "merged", CLOSED: "closed" } as const;

const diffText = ({ additions, deletions }: PullRequest) =>
  `${additions} line${additions === 1 ? "" : "s"} added, ${deletions} deleted`;

/** Pull requests to other people's repositories, each with its real state. */
export default function OpenSource({ pullRequests }: { pullRequests: PullRequest[] }) {
  if (pullRequests.length === 0) return null;

  return (
    <section id="open-source" aria-label="Open source">
      <SectionHeading>Open source</SectionHeading>
      <Box>
        <ul className="divide-y divide-border-muted">
          {pullRequests.map((pr) => (
            <li key={pr.url} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="font-mono text-xs break-words text-fg-muted">
                  {pr.repo} #{pr.number}
                </p>
                <h3 className="mt-1 text-sm font-semibold break-words">
                  <Link href={pr.url}>{pr.title}</Link>
                </h3>
                <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
                  <span data-tooltip={diffText(pr)}>
                    <span aria-hidden className="font-mono">
                      <span className="text-success">+{pr.additions}</span>{" "}
                      <span className="text-danger">−{pr.deletions}</span>
                    </span>
                    <span className="sr-only">{diffText(pr)}</span>
                  </span>
                  <span>{formatDate(pr.createdAt)}</span>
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
