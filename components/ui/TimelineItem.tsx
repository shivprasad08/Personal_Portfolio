import type { ReactNode } from "react";
import type { Icon } from "@primer/octicons-react";

interface TimelineItemProps {
  icon: Icon;
  children: ReactNode;
}

/** One entry of a vertical timeline. The line runs behind the icon, through the whole entry. */
export default function TimelineItem({ icon: ItemIcon, children }: TimelineItemProps) {
  return (
    <li className="relative flex gap-3 py-3 first:pt-0 last:pb-0 before:absolute before:inset-y-0 before:left-4 before:w-px before:bg-border">
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border border-border bg-surface text-fg-muted">
        <ItemIcon size={16} />
      </span>
      <div className="min-w-0 flex-1 pt-1">{children}</div>
    </li>
  );
}
