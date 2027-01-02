import RelativeTime from "@/components/RelativeTime";
import Link from "@/components/ui/Link";
import { formatDate } from "@/lib/format";
import type { Commit } from "@/lib/github/types";

export default function LatestActivity({ commit }: { commit: Commit }) {
  return (
    <section aria-label="Latest activity" className="border-t border-border pt-4">
      <h2 className="text-sm font-semibold text-fg">Latest activity</h2>
      <p className="mt-2 text-xs text-fg-muted">
        Commit to <span className="font-mono">{commit.repo}</span>,{" "}
        <RelativeTime time={commit.committedAt} date={formatDate(commit.committedAt)} />
      </p>
      <Link href={commit.url} data-tooltip={commit.message} className="block truncate text-sm">
        {commit.message}
      </Link>
    </section>
  );
}
