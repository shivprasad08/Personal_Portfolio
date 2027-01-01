"use client";

import { useEffect, useRef, useState } from "react";
import { type RaftAction, trackRaft } from "@/lib/analytics";
import {
  advance,
  type Cluster,
  createCluster,
  createDemoCluster,
  findLeader,
  killNode,
  restartNode,
  writeKey,
} from "@/lib/raft-sim";
import RaftControls from "./RaftControls";
import RaftDiagram, { messageTransform, shownMessages } from "./RaftDiagram";
import RaftFrame from "./RaftFrame";

/** Caps fast displays at 60 frames per second. */
const MIN_FRAME_MS = 15;
/** After a pause, such as a hidden tab, continue from where it stopped instead of catching up. */
const MAX_FRAME_MS = 100;

/** The simulation. Runs only while it is on screen and not paused. */
export default function RaftSim() {
  const [cluster, setCluster] = useState(createDemoCluster);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const live = useRef(cluster);
  const resets = useRef(0);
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
      const next = advance(before, Math.min(elapsed, MAX_FRAME_MS));
      if (next.nodes !== before.nodes) return show(next);
      // Nothing happened, so only move the messages. This skips React between events.
      live.current = next;
      const marks = frame.current?.querySelector("[data-messages]")?.children ?? [];
      shownMessages(next).forEach((message, i) => marks[i]?.setAttribute("transform", messageTransform(message, next.now)));
    });
    return () => cancelAnimationFrame(request);
  }, [running]);

  /** Applies an action, and plays on so that its effect can be seen. */
  const act = (name: RaftAction, action: (c: Cluster) => Cluster) => () => {
    show(action(live.current));
    setPaused(false);
    trackRaft(name);
  };

  const toggle = () => {
    if (paused) trackRaft("play");
    setPaused(!paused);
  };

  const leader = findLeader(cluster);
  const stopped = cluster.nodes.find((node) => !node.alive);

  return (
    <RaftFrame
      ref={frame}
      diagram={<RaftDiagram cluster={cluster} />}
      events={cluster.events}
      caption={<p aria-live="polite">{cluster.caption}</p>}
      controls={
        <RaftControls
          playing={!paused}
          hasLeader={leader !== undefined}
          hasStopped={stopped !== undefined}
          actions={{
            toggle,
            write: act("write", writeKey),
            killLeader: act("kill", (c) => killNode(c, findLeader(c)?.id ?? 0)),
            restart: act("restart", (c) => restartNode(c, c.nodes.find((node) => !node.alive)?.id ?? 0)),
            reset: act("reset", () => createCluster(++resets.current)),
          }}
        />
      }
    />
  );
}
