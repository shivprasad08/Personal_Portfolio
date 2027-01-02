import type { ComponentProps } from "react";

/**
 * The browser's own select, so keyboard, screen readers and phones work as people expect. Browsers that can style its
 * list show it in the site's look (`.select` in globals.css), the others open their own.
 */
export default function Select({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <select
      className={`select noscript:hidden cursor-pointer rounded-md border border-border bg-surface px-2 py-1 text-xs text-fg transition-colors hover:bg-surface-hover ${className}`}
      {...props}
    />
  );
}
