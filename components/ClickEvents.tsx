"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

/** Counts clicks on links marked with `trackClick`, so that those links can stay server components. */
export default function ClickEvents() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button > 1) return; // 1 opens a new tab, 2 opens the menu
      const link = (event.target as Element).closest<HTMLElement>("[data-event]");
      if (link) track(link.dataset.event!, JSON.parse(link.dataset.eventProps!));
    };
    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onClick);
    };
  }, []);
  return null;
}
