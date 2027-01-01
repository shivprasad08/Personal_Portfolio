import { type Cluster, findLeader, type Message, type Node, nodeName } from "@/lib/raft-sim";
import { CELL, CELL_STEP, COMPACT, edgeBetween, type Layout, LOG_CELLS, PLATE_HEIGHT, plateWidth, WIDE } from "./layout";

const ROLE_STROKES = { leader: "stroke-success", candidate: "stroke-attention", follower: "stroke-fg-muted" };

/** Leaders and candidates are the nodes that start conversations, so only their edges are drawn. */
const isHub = (node: Node) => node.alive && node.role !== "follower";

/** Messages on a drawn edge. Those to or from a hub that has just stopped disappear with its edges. */
const shownMessages = (cluster: Cluster) =>
  cluster.messages.filter(({ from, to }) => isHub(cluster.nodes[from]) || isHub(cluster.nodes[to]));

const messageRadius = (message: Message) => ("entries" in message && message.entries.length > 0 ? 5 : 3);

/** Where a message is at a given time. */
function messageTransform(layout: Layout, message: Message, now: number) {
  const { from, to, sentAt, arrivesAt } = message;
  const progress = Math.min(1, Math.max(0, (now - sentAt) / (arrivesAt - sentAt)));
  const { x1, y1, x2, y2 } = edgeBetween(layout, from, to, messageRadius(message));
  return `translate(${(x1 + (x2 - x1) * progress).toFixed(1)} ${(y1 + (y2 - y1) * progress).toFixed(1)})`;
}

/** Moves the messages between renders, in every drawing. */
export function moveMessages(frame: Element, cluster: Cluster) {
  const messages = shownMessages(cluster);
  for (const [name, layout] of Object.entries({ wide: WIDE, compact: COMPACT })) {
    const marks = frame.querySelector(`[data-messages=${name}]`)?.children ?? [];
    messages.forEach((message, i) =>
      marks[i]?.setAttribute("transform", messageTransform(layout, message, cluster.now))
    );
  }
}

function cellColor(node: Node, index: number) {
  if (index >= node.commit) return "fill-fg-subtle";
  return node.alive ? "fill-success" : "fill-success/35";
}

function NodeMark({ layout, node }: { layout: Layout; node: Node }) {
  const { radius, termPrefix } = layout;
  const { x, y } = layout.nodes[node.id];
  const plate = layout.plates[node.id];
  // A snapshot takes the place of two entries.
  const hasSnapshot = node.snapshot > 0;
  const first = Math.max(node.snapshot, node.log.length - (hasSnapshot ? LOG_CELLS - 2 : LOG_CELLS));
  const cells = node.log.slice(first);
  const steps = cells.length + (hasSnapshot ? 2 : 0);
  const stripX = plate.x - (steps * CELL_STEP - (CELL_STEP - CELL)) / 2;
  const cellsX = stripX + (hasSnapshot ? 2 * CELL_STEP : 0);
  const width = plateWidth(layout, node.alive ? node.role : "stopped", node.term);
  const cross = Math.round((radius * 2) / 3);

  return (
    <g>
      <g className={node.alive ? "" : "opacity-50"}>
        <circle
          cx={x}
          cy={y}
          r={radius}
          strokeWidth={node.role === "leader" ? 3 : 2}
          strokeDasharray={node.alive ? undefined : "4 4"}
          className={`fill-surface ${ROLE_STROKES[node.role]}`}
        />
        {!node.alive && (
          <path
            d={`M${x - cross} ${y - cross} L${x + cross} ${y + cross} M${x + cross} ${y - cross} L${x - cross} ${y + cross}`}
            className="stroke-fg-muted"
          />
        )}
        <text x={x} y={y + 4} textAnchor="middle" className="fill-fg text-xs font-semibold">
          {nodeName(node.id)}
        </text>
      </g>
      <rect x={plate.x - width / 2} y={plate.y} width={width} height={PLATE_HEIGHT} rx={4} className="fill-canvas" />
      <text x={plate.x} y={plate.y + 14} textAnchor="middle" className="fill-fg-muted text-xs">
        {node.alive ? `${node.role} · ${termPrefix}${node.term}` : "stopped"}
      </text>
      {hasSnapshot && (
        <rect
          x={stripX + 0.75}
          y={plate.y + 22.75}
          width={CELL_STEP + CELL - 1.5}
          height={CELL - 1.5}
          rx={2}
          strokeWidth={1.5}
          className={`fill-surface ${node.alive ? "stroke-success" : "stroke-success/35"}`}
        />
      )}
      {cells.map((_, i) => (
        <rect
          key={first + i}
          x={cellsX + i * CELL_STEP}
          y={plate.y + 22}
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

interface DrawingProps {
  cluster: Cluster;
  layout: Layout;
  name: "wide" | "compact";
  className: string;
}

function Drawing({ cluster, layout, name, className }: DrawingProps) {
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-label={describe(cluster)}
      className={`mx-auto w-full ${className}`}
    >
      <g className="stroke-fg-muted/40">
        {cluster.nodes.filter(isHub).flatMap((hub) =>
          cluster.nodes
            .filter((node) => node.id !== hub.id)
            .map((node) => <line key={`${hub.id}-${node.id}`} {...edgeBetween(layout, hub.id, node.id)} />)
        )}
      </g>
      <g data-messages={name} className="fill-accent">
        {shownMessages(cluster).map((message) => {
          const transform = messageTransform(layout, message, cluster.now);
          return message.type === "snapshot" ? (
            <rect key={message.id} x={-4} y={-4} width={8} height={8} rx={2} transform={transform} />
          ) : (
            <circle key={message.id} r={messageRadius(message)} transform={transform} />
          );
        })}
      </g>
      {cluster.nodes.map((node) => (
        <NodeMark key={node.id} layout={layout} node={node} />
      ))}
    </svg>
  );
}

interface RaftDiagramProps {
  cluster: Cluster;
  /** Draws only this size. Without it the screen width decides. */
  size?: "wide" | "compact";
}

/**
 * One moment of the cluster. Has no state, so the server can draw the first frame. The server doesn't know
 * the screen width, so without a size both drawings are in the page and CSS shows one.
 */
export default function RaftDiagram({ cluster, size }: RaftDiagramProps) {
  if (size === "compact") return <Drawing cluster={cluster} layout={COMPACT} name="compact" className="max-w-[340px]" />;
  if (size === "wide") return <Drawing cluster={cluster} layout={WIDE} name="wide" className="max-w-[400px]" />;
  return (
    <>
      <Drawing cluster={cluster} layout={COMPACT} name="compact" className="max-w-[340px] min-[480px]:hidden" />
      <Drawing cluster={cluster} layout={WIDE} name="wide" className="max-w-[400px] max-[479.98px]:hidden" />
    </>
  );
}
