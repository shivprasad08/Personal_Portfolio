import type { ReactNode, Ref } from "react";
import type { LogEvent } from "@/lib/raft-sim";

interface RaftFrameProps {
  ref?: Ref<HTMLDivElement>;
  diagram: ReactNode;
  caption: ReactNode;
  controls: ReactNode;
  /** The last milestones. Left out of the case study's scenes, whose text says what happens. */
  events?: LogEvent[];
  /** Explains the snapshot mark as well. */
  snapshots?: boolean;
}

const KEY = [
  { label: "committed entry", className: "rounded-cell bg-success" },
  { label: "not committed yet", className: "rounded-cell bg-fg-subtle" },
  { label: "message", className: "rounded-pill bg-accent" },
];

const SNAPSHOT_KEY = { label: "snapshot", className: "rounded-cell border border-success" };

/** Layout shared by the static first frame and the simulation, so that swapping them moves nothing. */
export default function RaftFrame({ ref, diagram, caption, controls, events, snapshots = false }: RaftFrameProps) {
  return (
    <div ref={ref} className="space-y-3">
      {diagram}
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-fg-muted">
        {[...KEY, ...(snapshots ? [SNAPSHOT_KEY] : [])].map(({ label, className }) => (
          <li key={label} className="flex items-center gap-1">
            <span className={`h-2 w-2 ${className}`} /> {label}
          </li>
        ))}
      </ul>
      {/* Always room for the longest caption and three events, so that the controls never move. */}
      <div className="min-h-[63px] min-[375px]:min-h-[42px] text-center text-sm text-fg">{caption}</div>
      {events && (
        <ol aria-label="Last events" className="h-[54px] text-center text-xs text-fg-muted">
          {events.map(({ id, term, text }) => (
            <li key={id}>
              term {term} · {text}
            </li>
          ))}
        </ol>
      )}
      {controls}
    </div>
  );
}
