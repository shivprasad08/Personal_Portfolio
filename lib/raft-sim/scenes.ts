import { advance, type Cluster, createDemoCluster, findLeader, killNode, readKey, restartNode, writeKey } from "./index";

// The scripted runs of the Mini-Redis case study. The cluster's seed is fixed, so each one always plays the same.

export const SCENE_IDS = ["heartbeats", "commit", "failover", "snapshot", "read"] as const;
export type SceneId = (typeof SCENE_IDS)[number];

interface Scene {
  start: () => Cluster;
  /** What happens, and how many milliseconds after the start. */
  script: { at: number; run: (c: Cluster) => Cluster }[];
  /** When it starts again. */
  length: number;
  /** The moment shown when nothing may move. */
  still: number;
}

/** The node that is stopped in the snapshot scene: the leader's neighbour, so never the leader. */
const laggard = (c: Cluster) => (findLeader(c)!.id + 1) % c.nodes.length;

const killLeader = (c: Cluster) => killNode(c, findLeader(c)!.id);
const restartStopped = (c: Cluster) => restartNode(c, c.nodes.find((node) => !node.alive)!.id);

const SCENES: Record<SceneId, Scene> = {
  heartbeats: { start: createDemoCluster, script: [], length: Infinity, still: 250 },
  commit: { start: createDemoCluster, script: [{ at: 800, run: writeKey }], length: 5000, still: 1700 },
  failover: { start: createDemoCluster, script: [{ at: 800, run: killLeader }], length: 7000, still: 3900 },
  snapshot: {
    start: () => createDemoCluster(5),
    script: [
      { at: 600, run: (c) => killNode(c, laggard(c)) },
      { at: 1800, run: writeKey },
      { at: 3600, run: writeKey },
      { at: 5200, run: restartStopped },
    ],
    length: 10_500,
    still: 6000,
  },
  read: { start: createDemoCluster, script: [{ at: 1200, run: readKey }], length: 5500, still: 2200 },
};

/** Where a scene begins. Takes a few milliseconds to work out, so keep the result. */
export const startScene = (id: SceneId) => SCENES[id].start();

/** Moves a scene forward, running its script, and back to the start at its end. */
export function playScene(id: SceneId, start: Cluster, cluster: Cluster, ms: number): Cluster {
  const { script, length } = SCENES[id];
  const until = cluster.now + ms;
  if (until - start.now >= length) return start;
  let c = cluster;
  for (const { at, run } of script) {
    const time = start.now + at;
    if (time > cluster.now && time <= until) c = run(advance(c, time - c.now));
  }
  return advance(c, until - c.now);
}

/** One telling moment of a scene. */
export function sceneStill(id: SceneId): Cluster {
  const start = startScene(id);
  return playScene(id, start, start, SCENES[id].still);
}
