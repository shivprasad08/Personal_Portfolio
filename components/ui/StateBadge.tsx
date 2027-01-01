import type { ReactNode } from "react";
import {
  DotFillIcon,
  GitMergeIcon,
  GitPullRequestClosedIcon,
  GitPullRequestIcon,
} from "@primer/octicons-react";

export type State = "merged" | "open" | "closed" | "live";

// The label stays in `fg` so it is readable on every tint; colour is carried by icon and border.
const STATES = {
  merged: { label: "Merged", Icon: GitMergeIcon, className: "border-done bg-done/15", iconClassName: "text-done" },
  open: { label: "Open", Icon: GitPullRequestIcon, className: "border-success bg-success/15", iconClassName: "text-success" },
  closed: { label: "Closed", Icon: GitPullRequestClosedIcon, className: "border-danger bg-danger/15", iconClassName: "text-danger" },
  live: { label: "Live", Icon: DotFillIcon, className: "border-success bg-success/15", iconClassName: "text-success" },
};

interface StateBadgeProps {
  state: State;
  /** Overrides the default label, e.g. "3 merged". */
  children?: ReactNode;
}

export default function StateBadge({ state, children }: StateBadgeProps) {
  const { label, Icon, className, iconClassName } = STATES[state];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-pill border px-2 py-1 text-xs font-semibold text-fg ${className}`}
    >
      <Icon size={12} className={iconClassName} />
      {children ?? label}
    </span>
  );
}
