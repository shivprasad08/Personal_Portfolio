import { NODE_COUNT } from "../../lib/raft-sim";

// Where everything in the Raft diagram goes. The label plates sit outside the ring of nodes, clear of every line
// between two nodes, so a message never passes over or under one; layout.test.ts checks this.

interface Point {
  x: number;
  y: number;
}

export interface Layout {
  width: number;
  height: number;
  /** Radius of a node. */
  radius: number;
  nodes: Point[];
  /** Middle of the top edge of each label plate. */
  plates: Point[];
  /** Measured widths of the labels at one-digit terms, as SVG can't size a shape to its text. */
  labelWidths: { leader: number; follower: number; candidate: number; stopped: number };
  /** Between the role and the term: "leader · term 1" or "leader · t1". */
  termPrefix: string;
}

export const CELL = 8;
export const CELL_STEP = 10;
/** Newest entries shown per node. */
export const LOG_CELLS = 6;
export const PLATE_HEIGHT = 34;
const PLATE_PADDING = 4;
const DIGIT_WIDTH = 8;

/** From 480px. */
export const WIDE: Layout = {
  width: 384,
  height: 238,
  radius: 18,
  nodes: [
    { x: 192, y: 57 },
    { x: 300, y: 102 },
    { x: 256, y: 180 },
    { x: 128, y: 180 },
    { x: 84, y: 102 },
  ],
  plates: [
    { x: 192, y: 0 },
    { x: 325, y: 46 },
    { x: 256, y: 202 },
    { x: 128, y: 202 },
    { x: 59, y: 46 },
  ],
  labelWidths: { leader: 79, follower: 88, candidate: 101, stopped: 46 },
  termPrefix: "term ",
};

/** Below 480px. */
export const COMPACT: Layout = {
  width: 310,
  height: 204,
  radius: 14,
  nodes: [
    { x: 155, y: 53 },
    { x: 246, y: 90 },
    { x: 206, y: 152 },
    { x: 104, y: 152 },
    { x: 64, y: 90 },
  ],
  plates: [
    { x: 155, y: 0 },
    { x: 263, y: 37 },
    { x: 206, y: 170 },
    { x: 104, y: 170 },
    { x: 47, y: 37 },
  ],
  labelWidths: { leader: 54, follower: 63, candidate: 76, stopped: 46 },
  termPrefix: "t",
};

/** Width of the plate behind a label and its log. */
export function plateWidth({ labelWidths }: Layout, label: keyof Layout["labelWidths"], term: number) {
  const digits = label === "stopped" ? 0 : String(term).length - 1;
  return Math.max(labelWidths[label] + digits * DIGIT_WIDTH, LOG_CELLS * CELL_STEP) + 2 * PLATE_PADDING;
}

/** Where the line between two nodes leaves the first circle and meets the second, `gap` further out. */
export function edgeBetween({ nodes, radius }: Layout, from: number, to: number, gap = 0) {
  const [a, b] = [nodes[from], nodes[to]];
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const [dx, dy] = [((b.x - a.x) / length) * (radius + gap), ((b.y - a.y) / length) * (radius + gap)];
  return { x1: a.x + dx, y1: a.y + dy, x2: b.x - dx, y2: b.y - dy };
}

export const NODE_IDS = Array.from({ length: NODE_COUNT }, (_, id) => id);
