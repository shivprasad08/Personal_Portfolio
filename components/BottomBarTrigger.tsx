"use client";

import { type ReactNode, useEffect, useRef } from "react";

/** Height of the sticky header. Buttons behind it count as out of view. */
const HEADER_PX = 64;

interface BottomBarTriggerProps {
  className?: string;
  children: ReactNode;
}

/**
 * Wraps the buttons that the phone bottom bar repeats. The bar shows once they have scrolled off the top;
 * see `.bottom-bar` in globals.css. On pages without this wrapper the bar is always there.
 */
export default function BottomBarTrigger({ className, children }: BottomBarTriggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { dataset } = document.documentElement;
    const observer = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect }]) => {
        if (!isIntersecting && boundingClientRect.top < HEADER_PX) dataset.bottomBar = "";
        else delete dataset.bottomBar;
      },
      { rootMargin: `-${HEADER_PX}px 0px 0px` }
    );
    observer.observe(ref.current!);
    return () => {
      observer.disconnect();
      delete dataset.bottomBar;
    };
  }, []);

  return (
    <div ref={ref} data-bottom-bar-trigger className={className}>
      {children}
    </div>
  );
}
