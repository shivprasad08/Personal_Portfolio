import type { ReactNode } from "react";

export default function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-pill border border-border-muted bg-surface-hover px-2 py-1 font-mono text-xs text-accent">
      {children}
    </span>
  );
}
