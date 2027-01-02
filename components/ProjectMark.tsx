import type { CSSProperties, ReactNode } from "react";

// 20px monograms in the illustration style of DESIGN.md. `data-highlight` parts get the language colour.
const MARKS: Record<string, ReactNode> = {
  // M, with the leader node where its strokes meet.
  mini_redis: (
    <>
      <path d="M3.5 16V4l6.5 6.5L16.5 4v12" />
      <circle cx="10" cy="11" r="2.5" data-highlight className="fill-surface" />
    </>
  ),
  // C, drawn as an edge between two nodes of a graph.
  CodeGraph: (
    <>
      <path d="M13.2 4.6a6.5 6.5 0 1 0 0 10.8" />
      <circle cx="15" cy="5.5" r="2" className="fill-surface" />
      <circle cx="15" cy="14.5" r="2" data-highlight className="fill-surface" />
    </>
  ),
  // B, with the short line of a summary below it.
  Briefly: (
    <>
      <path d="M5 13V2.5h5.5a2.6 2.6 0 0 1 0 5.2H5h6.2a2.65 2.65 0 0 1 0 5.3Z" />
      <path d="M5 17h9" data-highlight />
    </>
  ),
  // E, with a second person's cursor as its middle line.
  CodeEditor: (
    <>
      <path d="M14.5 3.5H4.5v13h10M4.5 10h5" />
      <path d="M14 7.5v5M12.8 7.5h2.4M12.8 12.5h2.4" data-highlight />
    </>
  ),
};

interface ProjectMarkProps {
  repo: string;
  /** The project's language colour. */
  color?: string | null;
}

/** Decorative: the project's name always stands next to it. */
export default function ProjectMark({ repo, color }: ProjectMarkProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={20}
      height={20}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-fg-muted [&_[data-highlight]]:stroke-(--mark)"
      style={{ "--mark": color ?? "currentColor" } as CSSProperties}
    >
      {MARKS[repo]}
    </svg>
  );
}
