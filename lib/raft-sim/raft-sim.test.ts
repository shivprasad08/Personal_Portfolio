import { describe, expect, it } from "vitest";
import {
  advance,
  type Cluster,
  createCluster,
  createDemoCluster,
  type Entry,
  findLeader,
  killNode,
  MAJORITY,
  NODE_COUNT,
  readKey,
  restartNode,
  writeKey,
} from "./index";
import { playScene, SCENE_IDS, sceneStill, startScene } from "./scenes";

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

const same = (a: Entry | undefined, b: Entry | undefined) => a?.term === b?.term && a?.key === b?.key;

/** Checks the Raft safety rules against everything seen so far in one run. Plain checks, as it runs very often. */
function createChecker() {
  const leaders = new Map<number, number>();
  const committed: Entry[] = [];
  let last: Cluster["nodes"] | undefined;
  const assert = (ok: boolean, rule: string, c: Cluster) => {
    if (!ok) throw new Error(`${rule} broken at ${c.now} ms: ${JSON.stringify(c.nodes)}`);
  };

  return (c: Cluster) => {
    if (c.nodes === last) return; // nothing happened
    last = c.nodes;
    for (const node of c.nodes) {
      if (node.role === "leader") {
        assert((leaders.get(node.term) ?? node.id) === node.id, "election safety (one leader per term)", c);
        leaders.set(node.term, node.id);
      }
      assert(node.commit <= node.log.length, "commit index within the log", c);
      assert(node.snapshot <= node.commit, "snapshots hold committed entries only", c);
      for (let i = 0; i < node.commit; i++) {
        committed[i] ??= node.log[i];
        assert(same(node.log[i], committed[i]), "state-machine safety", c);
      }
    }
    const leader = findLeader(c);
    const isNewest = leader?.term === Math.max(...leaders.keys());
    committed.forEach((entry, i) => {
      if (leader && isNewest) assert(same(leader.log[i], entry), "leader completeness", c);
      const stored = c.nodes.filter((n) => same(n.log[i], entry)).length; // stopped nodes included
      assert(stored >= MAJORITY, "committed entries are kept by a majority", c);
    });
    for (const a of c.nodes) {
      for (const b of c.nodes.slice(a.id + 1)) {
        let i = Math.min(a.log.length, b.log.length) - 1;
        while (i >= 0 && a.log[i].term !== b.log[i].term) i--;
        for (; i >= 0; i--) assert(same(a.log[i], b.log[i]), "log matching", c);
      }
    }
  };
}

function run(c: Cluster, ms: number, check?: (c: Cluster) => void) {
  for (let t = 0; t < ms; t += 50) {
    c = advance(c, 50);
    check?.(c);
  }
  return c;
}

// The safety runs take about 5 seconds each, which is the default limit.
describe("raft-sim", { timeout: 30_000 }, () => {
  it("is deterministic and doesn't change its input", () => {
    const start = createCluster(3);
    const copy = structuredClone(start);
    const play = () => run(killNode(run(writeKey(run(start, 8000)), 300), 0), 9000);
    expect(play()).toEqual(play());
    expect(start).toEqual(copy);
  });

  it("gives the same result however time is sliced", () => {
    const start = createCluster(5);
    expect(run(start, 20_000)).toEqual(advance(start, 20_000));
  });

  it("elects one leader and keeps it while heartbeats arrive", () => {
    for (const seed of SEEDS) {
      const elected = run(createCluster(seed), 40_000);
      const leader = findLeader(elected);
      expect(leader).toBeDefined();
      expect(findLeader(run(elected, 20_000))).toMatchObject({ id: leader!.id, term: leader!.term });
    }
  });

  it("commits a write once a majority stores it", () => {
    let c = writeKey(run(createCluster(1), 40_000));
    const index = findLeader(c)!.log.length;
    expect(findLeader(c)!.commit).toBeLessThan(index);
    c = run(c, 3000);
    expect(c.nodes.every((node) => node.commit === index)).toBe(true);
    expect(c.nodes.every((node) => node.log.at(-1)!.key === "k1")).toBe(true);
  });

  it("keeps committed entries when the leader is killed, and repairs it after a restart", () => {
    for (const seed of SEEDS) {
      const check = createChecker();
      let c = run(createCluster(seed), 40_000, check);
      c = run(writeKey(c), 3000, check);
      const first = findLeader(c)!.id;
      c = run(killNode(c, first), 40_000, check);
      const second = findLeader(c)!;
      expect(second.id).not.toBe(first);
      expect(second.log.some((entry) => entry.key === "k1")).toBe(true);
      c = run(writeKey(c), 3000, check);
      c = run(restartNode(c, first), 40_000, check);
      expect(c.nodes[first].log).toEqual(findLeader(c)!.log);
    }
  });

  it("doesn't elect a leader or commit without a majority", () => {
    let c = run(createCluster(2), 40_000);
    for (let i = 0; i < 3; i++) {
      c = run(killNode(c, findLeader(c)!.id), 40_000);
    }
    expect(findLeader(c)).toBeUndefined();
    expect(writeKey(c)).toBe(c);
  });

  it.each([
    ["without snapshots", Infinity],
    ["with a snapshot every 3 entries", 3],
  ])("stays safe under random writes, kills and restarts, %s", (_, snapshotEvery) => {
    for (const seed of SEEDS) {
      const check = createChecker();
      let random = seed;
      const pick = (n: number) => (random = (random * 48271) % 2147483647) % n;
      let c = createCluster(seed, snapshotEvery);
      for (let i = 0; i < 40; i++) {
        c = run(c, 100 + pick(1500), check);
        const action = pick(4);
        if (action < 2) c = writeKey(c);
        else if (action === 2) c = killNode(c, pick(5));
        else c = restartNode(c, pick(5));
        check(c);
      }
      // With everyone back, the cluster recovers and agrees.
      for (const node of c.nodes) c = restartNode(c, node.id);
      c = run(c, 40_000, check);
      for (const node of c.nodes) expect(node.log).toEqual(findLeader(c)!.log);
    }
  });

  it("keeps what a stopped node had committed, and forgets it on restart", () => {
    const c = createDemoCluster();
    const { id } = findLeader(c)!;
    const stopped = killNode(c, id);
    expect(stopped.nodes[id].commit).toBe(c.nodes[id].commit);
    expect(restartNode(stopped, id).nodes[id].commit).toBe(0);
  });

  it("explains why the entries of a restarted node are not committed yet", () => {
    const c = createDemoCluster();
    const leader = findLeader(c)!.id;
    const follower = (leader + 1) % NODE_COUNT;
    const restarted = restartNode(killNode(c, follower), follower);
    expect(restarted.caption).toBe(
      `n${follower + 1} restarted: it keeps its log but must learn the commit index from the leader's next heartbeat.`
    );
    expect(restarted.events[0].text).toBe(`n${follower + 1} restarted, commit index unknown`);
    expect(run(restarted, 2000).nodes[follower].commit).toBe(c.nodes[leader].commit);
    // Without a leader there is no heartbeat to wait for.
    expect(restartNode(killNode(c, leader), leader).caption).toContain("from the next leader");
  });

  it("records the last three milestones, newest first", () => {
    const start = createDemoCluster();
    const term = findLeader(start)!.term;
    expect(start.events.map((e) => e.text)).toEqual(["k3 committed on 3/5", "k2 committed on 3/5", "k1 committed on 3/5"]);
    const first = findLeader(start)!.id;
    const c = run(killNode(run(writeKey(start), 1500), first), 40_000);
    expect(c.events.map((e) => e.text)).toEqual([
      `n${findLeader(c)!.id + 1} elected leader`,
      `n${first + 1} stopped`,
      "k4 committed on 3/5",
    ]);
    expect(c.events[2].term).toBe(term);
    expect(c.events[0].term).toBe(findLeader(c)!.term);
  });

  it("catches a follower up with a snapshot when the entries it needs are gone", () => {
    let c = createDemoCluster(5);
    const leader = findLeader(c)!.id;
    const follower = (leader + 1) % NODE_COUNT;
    c = run(writeKey(killNode(c, follower)), 3000);
    expect(c.nodes[leader].snapshot).toBe(5);
    let sent = false;
    c = run(restartNode(c, follower), 4000, (now) => {
      sent ||= now.messages.some((m) => m.type === "snapshot" && m.to === follower);
      expect(now.messages.some((m) => m.type === "append" && m.to === follower && m.prevIndex < 5)).toBe(false);
    });
    expect(sent).toBe(true);
    expect(c.nodes[follower]).toMatchObject({ log: c.nodes[leader].log, commit: 5, snapshot: 5 });
  });

  it("answers a read only after a majority replied to messages sent after it arrived", () => {
    const start = createDemoCluster();
    const leader = findLeader(start)!;
    // Replies to the last heartbeat are still on their way here. They prove nothing about the time of the read.
    expect(start.messages.some((m) => m.type === "appendReply")).toBe(true);
    let c = readKey(start);
    const arrivedAt = c.now;
    while (c.nodes[leader.id].read) c = advance(c, 10);
    expect(c.now - arrivedAt).toBeGreaterThanOrEqual(600); // there and back, at 300 ms or more each way
    expect(c.events[0].text).toBe(`read served at entry ${leader.commit}`);
    expect(c.nodes[leader.id].log).toEqual(leader.log);
  });

  it("doesn't answer a read without a majority", () => {
    let c = createDemoCluster();
    const leader = findLeader(c)!.id;
    for (let i = 1; i <= 3; i++) c = killNode(c, (leader + i) % NODE_COUNT);
    c = run(readKey(c), 20_000);
    expect(c.nodes[leader].read).not.toBeNull();
    expect(c.events.some((e) => e.text.startsWith("read"))).toBe(false);
  });

  it.each(SCENE_IDS)("plays the %s scene the same way every time, safely, and repeats it", (id) => {
    const start = startScene(id);
    const play = (step: number, check?: (c: Cluster) => void) => {
      let c = start;
      for (let t = 0; t < 4000; t += step) {
        c = playScene(id, start, c, step);
        check?.(c);
      }
      return c;
    };
    expect(play(10, createChecker())).toEqual(play(100));
    if (id !== "heartbeats") {
      let c = start;
      let restarted = false;
      for (let t = 0; t < 12_000 && !restarted; t += 100) {
        c = playScene(id, start, c, 100);
        restarted = c === start;
      }
      expect(restarted).toBe(true);
    }
  });

  it("shows the point of each scene in its static frame", () => {
    const captions = SCENE_IDS.map((id) => sceneStill(id).caption);
    expect(captions).toEqual([
      "n1 leads term 1. k1, k2 and k3 are committed on all five nodes.",
      "k4 stored on 3/5 nodes → majority → committed.",
      "n5 timed out → candidate for term 2 → won 3/5 votes → leader.",
      "n2 needs entries that n1 has dropped → gets the snapshot instead.",
      "3/5 confirm n1 still leads → read answered at entry 4, nothing added to the log.",
    ]);
  });

  it("starts the demo with a leader and three committed keys", () => {
    const c = createDemoCluster();
    expect(findLeader(c)).toBeDefined();
    for (const node of c.nodes) {
      expect(node.log.slice(0, node.commit).flatMap((e) => e.key ?? [])).toEqual(["k1", "k2", "k3"]);
    }
  });
});
