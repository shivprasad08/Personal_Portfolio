"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Header height (64px) plus 24px. Matches `lg:top-[88px]` below. */
const TOP_PX = 88;

interface StickyAsideProps {
  label: string;
  className?: string;
  children: ReactNode;
}

/** Sidebar that stays in view on desktop, but only while all of it fits on the screen. */
export default function StickyAside({ label, className = "", children }: StickyAsideProps) {
  const ref = useRef<HTMLElement>(null);
  const [fits, setFits] = useState(false);

  useEffect(() => {
    const aside = ref.current;
    if (!aside) return;
    const update = () => setFits(TOP_PX + aside.offsetHeight <= window.innerHeight);
    const observer = new ResizeObserver(update); // also runs once at the start
    observer.observe(aside);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <aside ref={ref} aria-label={label} className={`min-w-0 self-start ${fits ? "lg:sticky lg:top-[88px]" : ""} ${className}`}>
      {children}
    </aside>
  );
}
