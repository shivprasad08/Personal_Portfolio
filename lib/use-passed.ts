"use client";

import { useEffect, useState } from "react";

/**
 * The last of these elements whose top has scrolled above a line on the screen; the first one before that, and the
 * last one at the end of the page, where it may not reach the line. Only reports, never changes the scrolling.
 *
 * @param line Distance from the top of the screen, in pixels or as a share of its height ("50%").
 */
export function usePassed(ids: readonly string[], line: number | `${number}%`) {
  const [current, setCurrent] = useState(ids[0]);
  const key = ids.join(" ");

  useEffect(() => {
    const elements = key.split(" ").flatMap((id) => document.getElementById(id) ?? []);
    const update = () => {
      const { scrollHeight } = document.documentElement;
      const isAtEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2;
      const y = typeof line === "number" ? line : (window.innerHeight * parseFloat(line)) / 100;
      const passed = isAtEnd ? elements : elements.filter((element) => element.getBoundingClientRect().top <= y);
      setCurrent((passed.at(-1) ?? elements[0])?.id);
    };
    update();
    // Browsers send at most one scroll event for each frame.
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [key, line]);

  return current;
}
