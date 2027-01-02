"use client";

import { useEffect, useRef, useState } from "react";
import { advance, type Cluster } from "@/lib/raft-sim";
import { moveMessages } from "./RaftDiagram";

/** Caps fast displays at 60 frames per second. */
const MIN_FRAME_MS = 15;
/** After a pause, such as a hidden tab, continue from where it stopped instead of catching up. */
const MAX_FRAME_MS = 100;

/**
 * Plays a cluster inside the element that gets `frame`. Runs only while that is on screen and not paused.
 * `step` moves the cluster forward; it must be the same function on every render.
 */
export function useSimulation(start: () => Cluster, step: (c: Cluster, ms: number) => Cluster = advance) {
  const [cluster, setCluster] = useState(start);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const live = useRef(cluster);
  const frame = useRef<HTMLDivElement>(null);
  const running = visible && !paused;

  const show = (next: Cluster) => {
    live.current = next;
    setCluster(next);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let request = requestAnimationFrame(function tick(now) {
      request = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < MIN_FRAME_MS) return;
      last = now;
      const before = live.current;
      const next = step(before, Math.min(elapsed, MAX_FRAME_MS));
      if (next.nodes !== before.nodes) return show(next);
      // Nothing happened, so only move the messages. This skips React between events.
      live.current = next;
      if (frame.current) moveMessages(frame.current, next);
    });
    return () => cancelAnimationFrame(request);
  }, [running, step]);

  /** Changes the cluster at this moment, which `cluster` can be slightly behind. */
  const change = (action: (c: Cluster) => Cluster) => show(action(live.current));

  return { cluster, change, paused, setPaused, frame };
}
