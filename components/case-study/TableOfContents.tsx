"use client";

import { ChevronDownIcon, ListUnorderedIcon } from "@primer/octicons-react";
import type { Heading } from "@/lib/case-studies";
import { usePassed } from "@/lib/use-passed";

// Just below where a heading stops after a click: 80px, from scroll-padding-top in globals.css.
const HEADER_LINE = 100;

function Headings({ outline, current }: { outline: Heading[]; current?: string }) {
  return (
    <ul className="text-sm">
      {outline.map(({ id, text, depth }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === current ? "location" : undefined}
            className={`block border-l-2 py-1 transition-colors hover:text-accent ${depth === 3 ? "pl-8" : "pl-4"} ${
              id === current ? "border-accent text-fg" : "border-border-muted text-fg-muted"
            }`}
          >
            {text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Stays beside the text from 1024px and marks the section being read. */
export function SideContents({ outline }: { outline: Heading[] }) {
  const current = usePassed(
    outline.map(({ id }) => id),
    HEADER_LINE
  );
  return (
    <nav
      aria-labelledby="contents"
      className="sticky top-[88px] max-h-[calc(100vh-104px)] space-y-2 overflow-y-auto max-lg:hidden"
    >
      <h2 id="contents" className="text-sm font-semibold">
        On this page
      </h2>
      <Headings outline={outline} current={current} />
    </nav>
  );
}

/** The same above the text on smaller screens, closed at first and again after a choice. */
export function TopContents({ outline }: { outline: Heading[] }) {
  return (
    <details className="disclosure group rounded-md border border-border bg-surface lg:hidden">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <ListUnorderedIcon size={16} className="text-fg-muted" /> On this page
        <ChevronDownIcon size={16} className="ml-auto text-fg-muted group-open:rotate-180" />
      </summary>
      <nav
        aria-label="On this page"
        className="px-4 pb-4"
        onClick={(event) => {
          if (event.target instanceof HTMLAnchorElement) event.currentTarget.closest("details")!.open = false;
        }}
      >
        <Headings outline={outline} />
      </nav>
    </details>
  );
}
