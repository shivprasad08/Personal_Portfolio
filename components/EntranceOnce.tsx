"use client";

import { useEffect } from "react";

/** Longer than the whole entrance: 200ms plus the stagger. */
const ENTRANCE_MS = 500;

/** Ends the entrance for good, so that it doesn't play again when the visitor returns to the homepage. */
export default function EntranceOnce() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      document.documentElement.dataset.entered = "";
    }, ENTRANCE_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return null;
}
