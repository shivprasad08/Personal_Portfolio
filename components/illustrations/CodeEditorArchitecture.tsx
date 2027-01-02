// Drawn from the repository's server/services: submit-api pushes runs to a Redis list, workers take them,
// run them in Docker and publish the output, and websocket-server passes it on to the room.

const COLUMNS = [12, 113, 214];
const ROWS = [22, 112];
const WIDTH = 78;
const HEIGHT = 56;

const BOXES = [
  { column: 0, row: 0, name: "Editors", detail: "browsers", stack: true },
  { column: 1, row: 0, name: "Rooms", detail: "Socket.IO" },
  { column: 2, row: 0, name: "Containers", detail: "Docker", stack: true },
  { column: 0, row: 1, name: "Submit API", detail: "Express" },
  { column: 1, row: 1, name: "Redis", detail: "" },
  { column: 2, row: 1, name: "Workers", detail: "pool", stack: true },
];

// Every arrow is a straight line, with a head at the end and, for two-way ones, at the start.
const ARROWS = [
  { d: "M96 50h11", heads: "M99 47l-3 3 3 3M104 47l3 3-3 3" }, // editors and room server: edits and output
  { d: "M51 84v22", heads: "M48 103l3 3 3-3" }, // editors to submit API: run
  { d: "M96 140h11", heads: "M104 137l3 3-3 3" }, // submit API to Redis
  { d: "M197 140h11", heads: "M200 137l-3 3 3 3M205 137l3 3-3 3" }, // Redis and workers: jobs and output
  { d: "M152 106V84", heads: "M149 87l3-3 3 3" }, // Redis to room server: output
  { d: "M253 106V84", heads: "M250 103l3 3 3-3M250 87l3-3 3 3" }, // workers and containers
];

export default function CodeEditorArchitecture({ alt, className }: { alt: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 304 190"
      role="img"
      aria-label={alt}
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`stroke-fg-muted ${className}`}
    >
      {BOXES.map(({ column, row, name, detail, stack }) => {
        const x = COLUMNS[column];
        const y = ROWS[row];
        return (
          <g key={name} className="fill-surface">
            {stack && <path d={`M${x + 6} ${y - 5}h${WIDTH - 7}a6 6 0 0 1 6 6v${HEIGHT - 13}`} fill="none" />}
            <rect x={x} y={y} width={WIDTH} height={HEIGHT} rx={6} />
            <g stroke="none" fontSize={12} textAnchor="middle">
              <text x={x + WIDTH / 2} y={y + 24} className="fill-fg">
                {name}
              </text>
              <text x={x + WIDTH / 2} y={y + 42} className="fill-fg-muted">
                {detail}
              </text>
            </g>
          </g>
        );
      })}
      {/* The queue, with the next run highlighted. */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={130 + i * 16}
          y={145}
          width={12}
          height={12}
          rx={2}
          className={i === 2 ? "stroke-accent" : undefined}
        />
      ))}
      {ARROWS.map(({ d, heads }) => (
        <path key={d} d={d + heads} />
      ))}
    </svg>
  );
}
