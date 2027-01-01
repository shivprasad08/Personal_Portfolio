import type { ReactNode } from "react";
import { GitPullRequestIcon } from "@primer/octicons-react";
import { LazyRaftScene } from "@/components/raft/LazyRaft";
import RaftDiagram from "@/components/raft/RaftDiagram";
import RaftFrame from "@/components/raft/RaftFrame";
import Link from "@/components/ui/Link";
import { SCENE_IDS, type SceneId, sceneStill } from "@/lib/raft-sim/scenes";
import StoryStage from "./StoryStage";

const stepId = (scene: SceneId) => `step-${scene}`;

/** A scene before it moves, and all there is of it with reduced motion. */
function Still({ scene, size }: { scene: SceneId; size: "wide" | "compact" }) {
  const cluster = sceneStill(scene);
  return (
    <RaftFrame
      diagram={<RaftDiagram cluster={cluster} size={size} />}
      snapshots={scene === "snapshot"}
      caption={<p>{cluster.caption}</p>}
      controls={<div className="h-[36px] motion-reduce:hidden" />}
    />
  );
}

/** The steps on the left and, from 1024px, one visualisation on the right that follows them. */
export function RaftStory({ children }: { children: ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_384px] lg:gap-8">
      <ol className="space-y-12 lg:space-y-0">{children}</ol>
      <div className="max-lg:hidden">
        <StoryStage
          steps={SCENE_IDS.map((scene) => ({ scene, id: stepId(scene), still: <Still scene={scene} size="wide" /> }))}
        />
      </div>
    </div>
  );
}

interface RaftStepProps {
  scene: SceneId;
  title: string;
  /** The pull request that built this, and what it is called here. */
  pr: number;
  prLabel: string;
  children: ReactNode;
}

export function RaftStep({ scene, title, pr, prLabel, children }: RaftStepProps) {
  return (
    <li id={stepId(scene)} className="space-y-4 lg:min-h-[440px]">
      <div className="rounded-md border border-border bg-surface p-4 lg:hidden">
        <LazyRaftScene scene={scene} size="compact">
          <Still scene={scene} size="compact" />
        </LazyRaftScene>
      </div>
      <h4 className="font-semibold">
        {SCENE_IDS.indexOf(scene) + 1}. {title}
      </h4>
      {children}
      <p className="text-sm">
        <Link href={`https://github.com/shivprasad08/mini_redis/pull/${pr}`} className="inline-flex items-center gap-2">
          <GitPullRequestIcon size={16} className="shrink-0" /> {prLabel} (#{pr})
        </Link>
      </p>
    </li>
  );
}
