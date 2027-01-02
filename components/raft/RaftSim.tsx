"use client";

import { useEffect, useEffectEvent } from "react";
import { type RaftAction, trackRaft } from "@/lib/analytics";
import {
  type Cluster,
  createCluster,
  createDemoCluster,
  findLeader,
  killNode,
  restartNode,
  writeKey,
} from "@/lib/raft-sim";
import { onPlayRaftDemo } from "@/lib/raft-sim/play-event";
import RaftControls from "./RaftControls";
import RaftDiagram from "./RaftDiagram";
import RaftFrame from "./RaftFrame";
import { useSimulation } from "./useSimulation";

/** The simulation that visitors control. */
export default function RaftSim() {
  const { cluster, change, paused, setPaused, frame } = useSimulation(createDemoCluster);

  /** Applies an action, and plays on so that its effect can be seen. */
  const act = (name: RaftAction, action: (c: Cluster) => Cluster) => () => {
    change(action);
    setPaused(false);
    trackRaft(name);
  };

  const toggle = () => {
    if (paused) trackRaft("play");
    setPaused(!paused);
  };

  // From the command palette.
  const play = useEffectEvent(() => paused && toggle());
  useEffect(() => onPlayRaftDemo(play), []);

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
            reset: act("reset", (c) => createCluster(c.random)),
          }}
        />
      }
    />
  );
}
