import type { ReactNode, Ref } from "react";

interface RaftFrameProps {
  ref?: Ref<HTMLDivElement>;
  diagram: ReactNode;
  caption: ReactNode;
  controls: ReactNode;
}

const KEY = [
  { label: "committed entry", className: "rounded-cell bg-success" },
  { label: "not committed yet", className: "rounded-cell bg-fg-subtle" },
  { label: "message", className: "rounded-pill bg-accent" },
];

/** Layout shared by the static first frame and the simulation, so that swapping them moves nothing. */
export default function RaftFrame({ ref, diagram, caption, controls }: RaftFrameProps) {
  return (
    <div ref={ref} className="space-y-3">
      {diagram}
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-fg-muted">
        {KEY.map(({ label, className }) => (
          <li key={label} className="flex items-center gap-1">
            <span className={`h-2 w-2 ${className}`} /> {label}
          </li>
        ))}
      </ul>
      {/* Room for three lines, as captions differ in length. */}
      <div className="h-16 text-center text-sm text-fg">{caption}</div>
      {controls}
    </div>
  );
}
