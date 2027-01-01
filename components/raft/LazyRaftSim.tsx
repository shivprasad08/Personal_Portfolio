"use client";

import { type ComponentType, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Shows `children`, a static first frame drawn by the server, and swaps in the simulation once it is
 * close to the screen. With reduced motion the static frame stays and nothing is downloaded.
 */
export default function LazyRaftSim({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [Sim, setSim] = useState<ComponentType | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true
  );

  useEffect(() => {
    if (reducedMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./RaftSim").then(
          (module) => setSim(() => module.default),
          () => {} // the static frame stays
        );
      },
      { rootMargin: "200px" }
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return <div ref={ref}>{Sim && !reducedMotion ? <Sim /> : children}</div>;
}
