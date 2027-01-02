"use client";

import type { ReactNode } from "react";
import { LazyRaftScene } from "@/components/raft/LazyRaft";
import type { SceneId } from "@/lib/raft-sim/scenes";
import { usePassed } from "@/lib/use-passed";

interface StoryStageProps {
  steps: { scene: SceneId; id: string; still: ReactNode }[];
}

/** The visualisation next to the steps. Shows the scene of the step that last crossed the middle of the screen. */
export default function StoryStage({ steps }: StoryStageProps) {
  const current = usePassed(
    steps.map(({ id }) => id),
    "50%"
  );
  const { scene, still } = steps.find(({ id }) => id === current) ?? steps[0];

  return (
    <div className="sticky top-[88px] rounded-md border border-border bg-surface p-4">
      <LazyRaftScene scene={scene} size="wide">
        {still}
      </LazyRaftScene>
    </div>
  );
}
