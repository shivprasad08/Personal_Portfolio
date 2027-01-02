// A small Raft cluster as a pure, deterministic state machine. Time is virtual (milliseconds) and
// all randomness comes from the seed, so the same seed and actions always give the same run.
// Left out on purpose: pre-vote, leases and membership changes.

export const NODE_COUNT = 5;
export const MAJORITY = 3;

// Slower than a real cluster, so that every step can be followed.
const HEARTBEAT_MS = 1000;
const ELECTION_MS = [1500, 3000] as const;
const DELIVERY_MS = [300, 450] as const;

const EVENTS_KEPT = 3;

export type Role = "follower" | "candidate" | "leader";

export interface Entry {
  term: number;
  /** null is the empty entry a new leader writes, so that it can commit entries from earlier terms. */
  key: string | null;
}

export interface Node {
  id: number;
  alive: boolean;
  role: Role;
  // Kept on disk, so they survive a restart.
  term: number;
  votedFor: number | null;
  log: Entry[];
  /**
   * Number of entries its snapshot replaces. They stay in `log` so that positions don't change, but the node no
   * longer has them: a follower that needs one gets the snapshot.
   */
  snapshot: number;
  // Kept in memory.
  /** Number of entries known to be committed. */
  commit: number;
  votes: number[];
  /** When the election starts, or for a leader when it sends the next heartbeat. */
  timeoutAt: number;
  /** Leader only: entries to send from, and entries known to be stored, for each node. */
  next: number[];
  match: number[];
  /** Leader only: the client read waiting for a majority to confirm the leader. */
  read: Read | null;
}

interface Read {
  /** The commit index when the read arrived. */
  index: number;
  since: number;
  confirmedBy: number[];
}

type Body =
  | { type: "vote"; lastIndex: number; lastTerm: number }
  | { type: "voteReply"; granted: boolean }
  | { type: "append"; prevIndex: number; prevTerm: number; entries: Entry[]; commit: number }
  | { type: "snapshot"; entries: Entry[] }
  | { type: "appendReply"; ok: boolean; stored: number; requestedAt: number };

export type Message = Body & {
  id: number;
  from: number;
  to: number;
  term: number;
  sentAt: number;
  arrivesAt: number;
};

export interface LogEvent {
  id: number;
  term: number;
  text: string;
}

export interface Cluster {
  now: number;
  random: number;
  nextId: number;
  writes: number;
  /** Nodes take a snapshot after this many newly committed entries. Infinity turns snapshots off. */
  snapshotEvery: number;
  nodes: Node[];
  messages: Message[];
  /** What happened last, in plain language. */
  caption: string;
  /** The last few milestones, newest first. */
  events: LogEvent[];
}

export const nodeName = (id: number) => `n${id + 1}`;
const others = (id: number) => Array.from({ length: NODE_COUNT }, (_, i) => i).filter((i) => i !== id);

// ---------- Helpers that change the working copy ----------

function record(c: Cluster, term: number, text: string) {
  c.events = [{ id: c.nextId++, term, text }, ...c.events].slice(0, EVENTS_KEPT);
}

/** Next random number in [min, max], using mulberry32. */
function random(c: Cluster, [min, max]: readonly [number, number]) {
  c.random = (c.random + 0x6d2b79f5) | 0;
  let t = Math.imul(c.random ^ (c.random >>> 15), 1 | c.random);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return Math.round(min + (((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * (max - min));
}

const resetTimeout = (c: Cluster, node: Node) => {
  node.timeoutAt = c.now + random(c, ELECTION_MS);
};

function send(c: Cluster, from: Node, to: number, body: Body) {
  const arrivesAt = c.now + random(c, DELIVERY_MS);
  c.messages.push({ ...body, id: c.nextId++, from: from.id, to, term: from.term, sentAt: c.now, arrivesAt });
}

function sendEntries(c: Cluster, leader: Node, to: number) {
  const prevIndex = leader.next[to];
  if (prevIndex < leader.snapshot) {
    send(c, leader, to, { type: "snapshot", entries: leader.log.slice(0, leader.snapshot) });
    if (c.nodes[to].alive) {
      c.caption = `${nodeName(to)} needs entries that ${nodeName(leader.id)} has dropped → gets the snapshot instead.`;
    }
    return;
  }
  send(c, leader, to, {
    type: "append",
    prevIndex,
    prevTerm: leader.log[prevIndex - 1]?.term ?? 0,
    entries: leader.log.slice(prevIndex),
    commit: leader.commit,
  });
}

function broadcastEntries(c: Cluster, leader: Node) {
  for (const id of others(leader.id)) sendEntries(c, leader, id);
  leader.timeoutAt = c.now + HEARTBEAT_MS;
}

function becomeFollower(c: Cluster, node: Node, term: number) {
  if (term > node.term) {
    node.term = term;
    node.votedFor = null;
  }
  if (node.role === "leader") resetTimeout(c, node);
  node.role = "follower";
  node.votes = [];
  node.read = null;
}

function startElection(c: Cluster, node: Node) {
  node.role = "candidate";
  node.term += 1;
  node.votedFor = node.id;
  node.votes = [node.id];
  resetTimeout(c, node);
  for (const id of others(node.id)) {
    send(c, node, id, { type: "vote", lastIndex: node.log.length, lastTerm: node.log.at(-1)?.term ?? 0 });
  }
  c.caption = `${nodeName(node.id)} timed out → candidate for term ${node.term}`;
}

function becomeLeader(c: Cluster, node: Node) {
  node.role = "leader";
  node.next = Array(NODE_COUNT).fill(node.log.length);
  node.match = Array(NODE_COUNT).fill(0);
  node.log.push({ term: node.term, key: null });
  broadcastEntries(c, node);
  c.caption = `${nodeName(node.id)} timed out → candidate for term ${node.term} → won ${node.votes.length}/${NODE_COUNT} votes → leader.`;
  record(c, node.term, `${nodeName(node.id)} elected leader`);
}

/** Replaces the committed part of the log with a snapshot once enough entries were added. */
function compact(c: Cluster, node: Node) {
  if (node.commit - node.snapshot < c.snapshotEvery) return;
  const dropped = node.commit - node.snapshot;
  node.snapshot = node.commit;
  c.caption = `${nodeName(node.id)} saved a snapshot of its state → dropped the ${dropped} log entries it covers.`;
}

/** Serves the waiting read once a majority, the leader included, answered a message sent after it arrived. */
function confirmRead(c: Cluster, leader: Node, from: number, requestedAt: number) {
  const { read } = leader;
  if (!read || requestedAt < read.since || read.confirmedBy.includes(from)) return;
  read.confirmedBy.push(from);
  if (read.confirmedBy.length < MAJORITY) return;
  leader.read = null;
  c.caption = `${read.confirmedBy.length}/${NODE_COUNT} confirm ${nodeName(leader.id)} still leads → read answered at entry ${read.index}, nothing added to the log.`;
  record(c, leader.term, `read served at entry ${read.index}`);
}

/** Commits what a majority stores. Only entries of the leader's own term count (Raft paper, 5.4.2). */
function advanceCommit(c: Cluster, leader: Node) {
  for (let size = leader.log.length; size > leader.commit; size--) {
    if (leader.log[size - 1].term !== leader.term) return;
    const stored = 1 + others(leader.id).filter((id) => leader.match[id] >= size).length;
    if (stored < MAJORITY) continue;
    const keys = leader.log.slice(leader.commit, size).flatMap((entry) => entry.key ?? []);
    leader.commit = size;
    if (keys.length > 0) {
      const names = keys.length === 1 ? keys[0] : `${keys[0]}–${keys.at(-1)}`;
      c.caption = `${names} stored on ${stored}/${NODE_COUNT} nodes → majority → committed.`;
      record(c, leader.term, `${names} committed on ${stored}/${NODE_COUNT}`);
    }
    compact(c, leader);
    return;
  }
}

function receive(c: Cluster, m: Message) {
  const node = c.nodes[m.to];
  if (!node.alive) return;
  if (m.term > node.term) becomeFollower(c, node, m.term);
  const current = m.term === node.term;

  switch (m.type) {
    case "vote": {
      const lastTerm = node.log.at(-1)?.term ?? 0;
      const upToDate = m.lastTerm > lastTerm || (m.lastTerm === lastTerm && m.lastIndex >= node.log.length);
      const granted = current && upToDate && (node.votedFor === null || node.votedFor === m.from);
      if (granted) {
        node.votedFor = m.from;
        resetTimeout(c, node);
      }
      return send(c, node, m.from, { type: "voteReply", granted });
    }
    case "voteReply":
      if (!current || node.role !== "candidate" || !m.granted) return;
      node.votes.push(m.from);
      if (node.votes.length >= MAJORITY) becomeLeader(c, node);
      return;
    case "append": {
      const requestedAt = m.sentAt;
      if (!current) return send(c, node, m.from, { type: "appendReply", ok: false, stored: 0, requestedAt });
      becomeFollower(c, node, m.term);
      resetTimeout(c, node);
      const matches =
        m.prevIndex === 0 || (m.prevIndex <= node.log.length && node.log[m.prevIndex - 1].term === m.prevTerm);
      if (!matches) {
        const stored = Math.min(node.log.length, m.prevIndex - 1);
        return send(c, node, m.from, { type: "appendReply", ok: false, stored, requestedAt });
      }
      // Cut the log only at a real conflict: a late message must not remove newer entries.
      m.entries.forEach((entry, i) => {
        const at = m.prevIndex + i;
        if (node.log[at] && node.log[at].term !== entry.term) node.log.length = at;
        node.log[at] ??= entry;
      });
      const stored = m.prevIndex + m.entries.length;
      node.commit = Math.max(node.commit, Math.min(m.commit, stored));
      compact(c, node);
      return send(c, node, m.from, { type: "appendReply", ok: true, stored, requestedAt });
    }
    case "snapshot": {
      const stored = m.entries.length;
      if (!current) return send(c, node, m.from, { type: "appendReply", ok: false, stored: 0, requestedAt: m.sentAt });
      becomeFollower(c, node, m.term);
      resetTimeout(c, node);
      if (stored > node.commit) {
        // Entries after the snapshot stay only if the log really continues from it.
        const continues = node.log[stored - 1]?.term === m.entries[stored - 1].term;
        node.log = continues ? [...m.entries, ...node.log.slice(stored)] : m.entries;
        node.commit = stored;
        node.snapshot = stored;
        c.caption = `${nodeName(node.id)} installed the snapshot → continues from entry ${stored + 1}.`;
        record(c, node.term, `${nodeName(node.id)} installed a snapshot`);
      }
      return send(c, node, m.from, { type: "appendReply", ok: true, stored, requestedAt: m.sentAt });
    }
    case "appendReply":
      if (!current || node.role !== "leader") return;
      if (m.ok) {
        node.match[m.from] = Math.max(node.match[m.from], m.stored);
        node.next[m.from] = Math.max(node.next[m.from], m.stored);
        advanceCommit(c, node);
        confirmRead(c, node, m.from, m.requestedAt);
      } else {
        // The logs differ here: try again from further back.
        node.next[m.from] = Math.max(node.match[m.from], Math.min(node.next[m.from] - 1, m.stored));
        sendEntries(c, node, m.from);
      }
  }
}

// ---------- Public API: every function returns a new state ----------

/** Five empty nodes, all followers. */
export function createCluster(seed: number, snapshotEvery = Infinity): Cluster {
  const c: Cluster = {
    now: 0,
    random: seed,
    nextId: 1,
    writes: 0,
    snapshotEvery,
    messages: [],
    nodes: Array.from({ length: NODE_COUNT }, (_, id) => ({
      id,
      alive: true,
      role: "follower",
      term: 0,
      votedFor: null,
      log: [],
      snapshot: 0,
      commit: 0,
      votes: [],
      timeoutAt: 0,
      next: [],
      match: [],
      read: null,
    })),
    caption: "Five followers, no leader yet. The first to time out asks for votes.",
    events: [],
  };
  for (const node of c.nodes) resetTimeout(c, node);
  return c;
}

const nextTimeout = (c: Cluster) =>
  c.nodes.filter((node) => node.alive).reduce<Node | null>((a, b) => (a && a.timeoutAt <= b.timeoutAt ? a : b), null);
const nextMessage = (c: Cluster) =>
  c.messages.reduce<Message | null>((a, b) => (a && a.arrivesAt <= b.arrivesAt ? a : b), null);

/** Moves time forward. Returns the same `nodes` and `messages` arrays if nothing happened. */
export function advance(cluster: Cluster, ms: number): Cluster {
  const until = cluster.now + ms;
  let c = cluster;
  for (;;) {
    const message = nextMessage(c);
    const node = nextTimeout(c);
    const at = Math.min(message?.arrivesAt ?? Infinity, node?.timeoutAt ?? Infinity);
    if (at > until) return { ...c, now: until };
    if (c === cluster) c = structuredClone(cluster);
    c.now = at;
    if (message && message.arrivesAt === at) {
      c.messages = c.messages.filter((m) => m.id !== message.id);
      receive(c, message);
    } else if (node) {
      const due = c.nodes[node.id];
      if (due.role === "leader") broadcastEntries(c, due);
      else startElection(c, due);
    }
  }
}

/** The working leader. After a failure an older leader may still think it leads, so take the highest term. */
export const findLeader = (c: Cluster) =>
  c.nodes.filter((n) => n.alive && n.role === "leader").sort((a, b) => b.term - a.term)[0] as Node | undefined;

/** A client writes a new key to the leader. Does nothing without one. */
export function writeKey(cluster: Cluster): Cluster {
  const c = structuredClone(cluster);
  const leader = findLeader(c);
  if (!leader) return cluster;
  const key = `k${++c.writes}`;
  leader.log.push({ term: leader.term, key });
  broadcastEntries(c, leader);
  c.caption = `${key} written to ${nodeName(leader.id)} → sent to the followers`;
  return c;
}

/** A client reads from the leader, which first checks that it still leads (ReadIndex). Does nothing without one. */
export function readKey(cluster: Cluster): Cluster {
  const c = structuredClone(cluster);
  const leader = findLeader(c);
  // A new leader learns what is committed only when an entry of its own term is.
  if (!leader || leader.log[leader.commit - 1]?.term !== leader.term) return cluster;
  leader.read = { index: leader.commit, since: c.now, confirmedBy: [leader.id] };
  broadcastEntries(c, leader);
  c.caption = `Read arrives → ${nodeName(leader.id)} notes commit index ${leader.commit} and asks the others: do I still lead?`;
  return c;
}

/** Stops a node. What it keeps in memory is lost when it restarts. */
export function killNode(cluster: Cluster, id: number): Cluster {
  const c = structuredClone(cluster);
  const node = c.nodes[id];
  if (!node.alive) return cluster;
  const wasLeader = node.role === "leader";
  Object.assign(node, { alive: false, role: "follower", votes: [], read: null });
  const left = c.nodes.filter((n) => n.alive).length;
  const effect =
    left < MAJORITY
      ? `${left} of ${NODE_COUNT} nodes left: no majority, so no leader and no writes.`
      : wasLeader
        ? "The others wait for a heartbeat that won't come."
        : "A majority is left, so the cluster carries on.";
  c.caption = `${nodeName(id)}${wasLeader ? ", the leader," : ""} stopped. ${effect}`;
  record(c, node.term, `${nodeName(id)} stopped`);
  return c;
}

/** Starts a stopped node again, as a follower. */
export function restartNode(cluster: Cluster, id: number): Cluster {
  const c = structuredClone(cluster);
  const node = c.nodes[id];
  if (node.alive) return cluster;
  // A snapshot holds only committed entries, so a node with one knows that much after a restart.
  Object.assign(node, { alive: true, commit: node.snapshot, next: [], match: [] });
  resetTimeout(c, node);
  const alive = c.nodes.filter((n) => n.alive).length;
  // The commit index is lost, so the node's entries show as not committed until a leader sends it again.
  let effect = "must learn the commit index from the leader's next heartbeat.";
  if (alive < MAJORITY) effect = `can't learn the commit index until ${MAJORITY} of ${NODE_COUNT} nodes are up.`;
  else if (!findLeader(c)) effect = "must learn the commit index from the next leader.";
  c.caption = `${nodeName(id)} restarted: it keeps its log but ${effect}`;
  record(c, node.term, `${nodeName(id)} restarted, commit index unknown`);
  return c;
}

/** Where the demo starts: a leader is in place and three keys are committed on every node. */
export function createDemoCluster(snapshotEvery?: number): Cluster {
  let c = createCluster(7, snapshotEvery);
  while (!findLeader(c)) c = advance(c, 100);
  c = advance(c, 1000);
  for (let i = 0; i < 3; i++) c = advance(writeKey(c), 500);
  while (c.nodes.some((node) => node.commit < 4)) c = advance(c, 100);
  const { id, term } = findLeader(c)!;
  return { ...c, caption: `${nodeName(id)} leads term ${term}. k1, k2 and k3 are committed on all five nodes.` };
}
