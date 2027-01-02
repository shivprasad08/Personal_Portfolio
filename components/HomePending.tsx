"use client";

import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { restoreHomePosition } from "@/components/case-study/ReturnToProjects";

const GOING_HOME = "app:going-home";
/** Faster navigations, which most are as links load their page ahead of time, never show a skeleton. */
const DELAY_MS = 150;

/** For navigations without a link. `hash` is the section, such as "#projects". */
export const announceHome = (hash: string) => window.dispatchEvent(new CustomEvent(GOING_HOME, { detail: hash }));

/**
 * Shows the homepage's skeleton while the homepage is on its way, at the place where it will open. Not a loading.tsx:
 * that would also put the skeleton in front of the finished page that the server sends.
 */
export default function HomePending({ skeleton, children }: { skeleton: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState<string | null>(null);
  const isPending = leaving === pathname;
  const hash = useRef("");

  useEffect(() => {
    let timer: number | undefined;
    const start = (target: string) => {
      hash.current = target;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLeaving(pathname), DELAY_MS);
    };
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href="/"], a[href^="/#"]');
      if (link) start(link.hash);
    };
    const onGoingHome = (event: Event) => start((event as CustomEvent<string>).detail);
    document.addEventListener("click", onClick);
    window.addEventListener(GOING_HOME, onGoingHome);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", onClick);
      window.removeEventListener(GOING_HOME, onGoingHome);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    if (!isPending || restoreHomePosition()) return;
    const section = hash.current && document.getElementById(hash.current.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [isPending]);

  return (
    <>
      <div hidden={isPending}>{children}</div>
      {isPending && skeleton}
    </>
  );
}
