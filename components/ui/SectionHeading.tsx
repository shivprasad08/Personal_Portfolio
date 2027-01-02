import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** Optional content on the right, e.g. a link or a filter. */
  action?: ReactNode;
  children: ReactNode;
}

export default function SectionHeading({ action, children }: SectionHeadingProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
      <h2 className="font-display text-lg font-semibold tracking-display text-fg">{children}</h2>
      {action}
    </div>
  );
}
