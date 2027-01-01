"use client";

import { useLayoutEffect } from "react";
import { ArrowLeftIcon } from "@primer/octicons-react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";

// Where the homepage was when a case study was opened. Kept for this visit only, like the browser's own history.
let position: number | undefined;
let isReturning = false;

/** On the homepage: remembers where it was left for a case study, and goes back there. */
export function HomePosition() {
  useLayoutEffect(() => {
    if (isReturning && position !== undefined) window.scrollTo({ top: position, behavior: "instant" });
    isReturning = false;

    const remember = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href^="/work/"]')) position = window.scrollY;
    };
    document.addEventListener("click", remember, true);
    return () => document.removeEventListener("click", remember, true);
  }, []);
  return null;
}

/** Back to where the homepage was, or to the pinned projects for visitors who came straight here. */
export function BackToProjects() {
  const router = useRouter();
  return (
    <NextLink
      href="/#projects"
      onClick={(event) => {
        if (position === undefined || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        isReturning = true;
        router.push("/", { scroll: false });
      }}
      className="inline-flex items-center gap-2 py-3 text-sm text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeftIcon size={16} /> Back to projects
    </NextLink>
  );
}
