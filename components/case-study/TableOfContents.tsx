"use client";

import { type MouseEvent, useEffect, useState } from "react";
import { ChevronDownIcon, ListUnorderedIcon } from "@primer/octicons-react";
import type { Heading } from "@/lib/case-studies";
import { usePassed } from "@/lib/use-passed";

// Just below where a heading stops after a click: 80px, from scroll-padding-top in globals.css.
const HEADER_LINE = 100;

/**
 * The section being read, or the one just chosen in the list. That one may not reach the top near the end of the
 * page, so it stays marked until the visitor scrolls on.
 */
function useCurrentHeading(outline: Heading[]) {
  const passed = usePassed(
    outline.map(({ id }) => id),
    HEADER_LINE
  );
  const [chosen, setChosen] = useState<string>();

  useEffect(() => {
    if (!chosen) return;
    let hasArrived = false;
    let timer: ReturnType<typeof setTimeout>;
    // The click scrolls too. Its scrolling is over after 200 ms without an event.
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => (hasArrived = true), 200);
    };
    const onScroll = () => (hasArrived ? setChosen(undefined) : wait());
    wait();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [chosen]);

  return [chosen ?? passed, setChosen] as const;
}

interface HeadingsProps {
  outline: Heading[];
  current?: string;
  onChoose?: (id: string) => void;
}

function Headings({ outline, current, onChoose }: HeadingsProps) {
  const choose = (event: MouseEvent, id: string) => {
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!opensElsewhere) onChoose?.(id);
  };
  return (
    <ul className="text-sm">
      {outline.map(({ id, text, depth }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            onClick={(event) => choose(event, id)}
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
  const [current, setChosen] = useCurrentHeading(outline);
  return (
    <nav
      aria-labelledby="contents"
      className="sticky top-[88px] max-h-[calc(100vh-104px)] space-y-2 overflow-y-auto max-lg:hidden"
    >
      <h2 id="contents" className="text-sm font-semibold">
        On this page
      </h2>
      <Headings outline={outline} current={current} onChoose={setChosen} />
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
