import { type Cluster, findLeader, type Message, type Node, NODE_COUNT, nodeName } from "@/lib/raft-sim";

// Sizes are in units of the 320 x 268 drawing.
const RADIUS = 18;
const CELL = 8;
const CELL_STEP = 10;
/** Newest entries shown per node. */
const LOG_CELLS = 6;
/** Backdrop of a label and its log, with this much space around them. */
const PLATE_PADDING = 4;
const PLATE_HEIGHT = 34;
/** Measured widths of the labels at one-digit terms, as SVG can't size a shape to its text. */
const LABEL_WIDTHS = { leader: 79, follower: 88, candidate: 101, stopped: 46 };
const DIGIT_WIDTH = 8;

const POSITIONS = Array.from({ length: NODE_COUNT }, (_, i) => {
  const angle = ((i * 72 - 90) * Math.PI) / 180;
  return { x: Math.round(160 + 102 * Math.cos(angle)), y: Math.round(126 + 104 * Math.sin(angle)) };
});

const ROLE_STROKES = { leader: "stroke-success", candidate: "stroke-attention", follower: "stroke-fg-muted" };

/** Where the line between two nodes leaves the first circle and meets the second, `gap` further out. */
function edgeBetween(from: number, to: number, gap = 0) {
  const [a, b] = [POSITIONS[from], POSITIONS[to]];
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const [dx, dy] = [((b.x - a.x) / length) * (RADIUS + gap), ((b.y - a.y) / length) * (RADIUS + gap)];
  return { x1: a.x + dx, y1: a.y + dy, x2: b.x - dx, y2: b.y - dy };
}

/** Leaders and candidates are the nodes that start conversations, so only their edges are drawn. */
const isHub = (node: Node) => node.alive && node.role !== "follower";

/** Messages on a drawn edge. Those to or from a hub that has just stopped disappear with its edges. */
export const shownMessages = (cluster: Cluster) =>
  cluster.messages.filter(({ from, to }) => isHub(cluster.nodes[from]) || isHub(cluster.nodes[to]));

const messageRadius = (message: Message) => (message.type === "append" && message.entries.length > 0 ? 5 : 3);

/** Where a message is at a given time. Also used to move it between renders. */
export function messageTransform(message: Message, now: number) {
  const { from, to, sentAt, arrivesAt } = message;
  const progress = Math.min(1, Math.max(0, (now - sentAt) / (arrivesAt - sentAt)));
  const { x1, y1, x2, y2 } = edgeBetween(from, to, messageRadius(message));
  return `translate(${(x1 + (x2 - x1) * progress).toFixed(1)} ${(y1 + (y2 - y1) * progress).toFixed(1)})`;
}

function cellColor(node: Node, index: number) {
  if (index >= node.commit) return "fill-fg-subtle";
  return node.alive ? "fill-success" : "fill-success/35";
}

function NodeMark({ node }: { node: Node }) {
  const { x, y } = POSITIONS[node.id];
  const first = Math.max(0, node.log.length - LOG_CELLS);
  const cells = node.log.slice(first);
  const stripX = x - (cells.length * CELL_STEP - (CELL_STEP - CELL)) / 2;
  const plateY = y + RADIUS + 4;
  const labelWidth = node.alive
    ? LABEL_WIDTHS[node.role] + (String(node.term).length - 1) * DIGIT_WIDTH
    : LABEL_WIDTHS.stopped;
  const plateWidth = Math.max(labelWidth, LOG_CELLS * CELL_STEP) + 2 * PLATE_PADDING;

  return (
    <g>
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
      </g>
      <rect
        x={x - plateWidth / 2}
        y={plateY}
        width={plateWidth}
        height={PLATE_HEIGHT}
        rx={4}
        className="fill-canvas"
      />
      <text x={x} y={plateY + 14} textAnchor="middle" className="fill-fg-muted text-xs">
        {node.alive ? `${node.role} · term ${node.term}` : "stopped"}
      </text>
      {cells.map((_, i) => (
        <rect
          key={first + i}
          x={stripX + i * CELL_STEP}
          y={plateY + 22}
          width={CELL}
          height={CELL}
          rx={2}
          className={cellColor(node, first + i)}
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
    <svg viewBox="0 0 320 268" role="img" aria-label={describe(cluster)} className="mx-auto block w-full max-w-[400px]">
      <g className="stroke-fg-muted/40">
        {cluster.nodes.filter(isHub).flatMap((hub) =>
          cluster.nodes
            .filter((node) => node.id !== hub.id)
            .map((node) => <line key={`${hub.id}-${node.id}`} {...edgeBetween(hub.id, node.id)} />)
        )}
      </g>
      <g data-messages className="fill-accent">
        {shownMessages(cluster).map((message) => (
          <circle key={message.id} r={messageRadius(message)} transform={messageTransform(message, cluster.now)} />
        ))}
      </g>
      {cluster.nodes.map((node) => (
        <NodeMark key={node.id} node={node} />
      ))}
    </svg>
  );
}
