"use client";

import { type ComponentType, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SceneId } from "@/lib/raft-sim/scenes";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Shows `children`, a static frame drawn by the server, and swaps in the moving version from `load` once it is
 * close to the screen. With reduced motion the static frame stays and nothing is downloaded.
 */
function useLazy<Props>(load: () => Promise<{ default: ComponentType<Props> }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [Loaded, setLoaded] = useState<ComponentType<Props> | null>(null);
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
        load().then(
          (module) => setLoaded(() => module.default),
          () => {} // the static frame stays
        );
      },
      { rootMargin: "200px" }
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [reducedMotion, load]);

  return { ref, Loaded: reducedMotion ? null : Loaded };
}

const loadSim = () => import("./RaftSim");
const loadScene = () => import("./RaftScene");

/** The simulation on the homepage. */
export function LazyRaftSim({ children }: { children: ReactNode }) {
  const { ref, Loaded } = useLazy(loadSim);
  return <div ref={ref}>{Loaded ? <Loaded /> : children}</div>;
}

interface LazyRaftSceneProps {
  scene: SceneId;
  size: "wide" | "compact";
  children: ReactNode;
}

/** A scene of the Mini-Redis case study. */
export function LazyRaftScene({ scene, size, children }: LazyRaftSceneProps) {
  const { ref, Loaded } = useLazy(loadScene);
  return <div ref={ref}>{Loaded ? <Loaded key={scene} scene={scene} size={size} /> : children}</div>;
}
