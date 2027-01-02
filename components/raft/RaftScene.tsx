"use client";

import { useState } from "react";
import { PauseIcon, PlayIcon } from "@primer/octicons-react";
import Button from "@/components/ui/Button";
import type { Cluster } from "@/lib/raft-sim";
import { playScene, type SceneId, startScene } from "@/lib/raft-sim/scenes";
import RaftDiagram from "./RaftDiagram";
import RaftFrame from "./RaftFrame";
import { useSimulation } from "./useSimulation";

interface RaftSceneProps {
  scene: SceneId;
  size: "wide" | "compact";
}

/** Plays one scene of the case study, over and over. Give it a key, as the scene can't change. */
export default function RaftScene({ scene, size }: RaftSceneProps) {
  const [{ start, step }] = useState(() => {
    const start = startScene(scene);
    return { start, step: (c: Cluster, ms: number) => playScene(scene, start, c, ms) };
  });
  const { cluster, paused, setPaused, frame } = useSimulation(() => start, step);
  const Icon = paused ? PlayIcon : PauseIcon;

  return (
    <RaftFrame
      ref={frame}
      diagram={<RaftDiagram cluster={cluster} size={size} />}
      snapshots={scene === "snapshot"}
      caption={<p>{cluster.caption}</p>}
      controls={
        <div className="flex justify-center">
          <Button size="small" onClick={() => setPaused(!paused)} className="w-[68px]">
            <Icon size={12} className="shrink-0" /> {paused ? "Play" : "Pause"}
          </Button>
        </div>
      }
    />
  );
}
