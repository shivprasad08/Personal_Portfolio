import { type Cluster, findLeader, type Message, type Node, NODE_COUNT, nodeName } from "@/lib/raft-sim";

// Sizes are in units of the 320 x 262 drawing.
const RADIUS = 18;
const CELL = 8;
const CELL_STEP = 10;
/** Newest entries shown per node. */
const LOG_CELLS = 6;

const POSITIONS = Array.from({ length: NODE_COUNT }, (_, i) => {
  const angle = ((i * 72 - 90) * Math.PI) / 180;
  return { x: Math.round(160 + 118 * Math.cos(angle)), y: Math.round(126 + 104 * Math.sin(angle)) };
});

const ROLE_STROKES = { leader: "stroke-success", candidate: "stroke-attention", follower: "stroke-fg-muted" };

/** Where a message is at a given time. Also used to move it between renders. */
export function messageTransform({ from, to, sentAt, arrivesAt }: Message, now: number) {
  const progress = Math.min(1, Math.max(0, (now - sentAt) / (arrivesAt - sentAt)));
  const [a, b] = [POSITIONS[from], POSITIONS[to]];
  return `translate(${(a.x + (b.x - a.x) * progress).toFixed(1)} ${(a.y + (b.y - a.y) * progress).toFixed(1)})`;
}

function NodeMark({ node }: { node: Node }) {
  const { x, y } = POSITIONS[node.id];
  const first = Math.max(0, node.log.length - LOG_CELLS);
  const cells = node.log.slice(first);
  const stripX = x - (cells.length * CELL_STEP - (CELL_STEP - CELL)) / 2;

  return (
    <g className={node.alive ? "" : "opacity-50"}>
      <circle
        cx={x}
        cy={y}
        r={RADIUS}
        strokeWidth={node.role === "leader" ? 3 : 2}
        strokeDasharray={node.alive ? undefined : "4 4"}
        className={`fill-surface ${ROLE_STROKES[node.role]}`}
      />
      {!node.alive && (
        <path
          d={`M${x - 12} ${y - 12} L${x + 12} ${y + 12} M${x + 12} ${y - 12} L${x - 12} ${y + 12}`}
          className="stroke-fg-muted"
        />
      )}
      <text x={x} y={y + 4} textAnchor="middle" className="fill-fg text-xs font-semibold">
        {nodeName(node.id)}
      </text>
      {/* The outline keeps the label clear of the lines behind it. */}
      <text
        x={x}
        y={y + RADIUS + 14}
        textAnchor="middle"
        strokeWidth={4}
        className="fill-fg-muted stroke-surface text-xs [paint-order:stroke]"
      >
        {node.alive ? node.role : "stopped"}, t{node.term}
      </text>
      {cells.map((entry, i) => (
        <rect
          key={first + i}
          x={stripX + i * CELL_STEP}
          y={y + RADIUS + 20}
          width={CELL}
          height={CELL}
          rx={2}
          className={first + i < node.commit ? "fill-success" : "fill-fg-subtle"}
        />
      ))}
    </g>
  );
}

function describe(cluster: Cluster) {
  const leader = findLeader(cluster);
  const stopped = cluster.nodes.filter((node) => !node.alive).map((node) => nodeName(node.id));
  return [
    "Raft cluster of five nodes.",
    leader ? `${nodeName(leader.id)} leads term ${leader.term}.` : "There is no leader.",
    stopped.length > 0 ? `Stopped: ${stopped.join(", ")}.` : "",
  ].join(" ");
}

/** One moment of the cluster. Has no state, so the server can draw the first frame. */
export default function RaftDiagram({ cluster }: { cluster: Cluster }) {
  return (
    <svg viewBox="0 0 320 262" role="img" aria-label={describe(cluster)} className="mx-auto block w-full max-w-[400px]">
      <g className="stroke-border">
        {POSITIONS.flatMap((a, i) =>
          POSITIONS.slice(i + 1).map((b, j) => <line key={`${i}-${i + j + 1}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />)
        )}
      </g>
      <g data-messages className="fill-accent">
        {cluster.messages.map((message) => (
          <circle
            key={message.id}
            r={message.type === "append" && message.entries.length > 0 ? 5 : 3}
            transform={messageTransform(message, cluster.now)}
          />
        ))}
      </g>
      {cluster.nodes.map((node) => (
        <NodeMark key={node.id} node={node} />
      ))}
    </svg>
  );
}
