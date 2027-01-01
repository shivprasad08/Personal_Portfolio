import { describe, expect, it } from "vitest";
import { COMPACT, edgeBetween, type Layout, NODE_IDS, PLATE_HEIGHT, plateWidth, WIDE } from "./layout";

/** The largest message: a dot of radius 5 or the corner of a snapshot, 8px wide with 2px corners. */
const DOT_RADIUS = 5;

/** The plate of a candidate at a two-digit term, the widest label. */
function widestPlate(layout: Layout, id: number) {
  const width = plateWidth(layout, "candidate", 10);
  const { x, y } = layout.plates[id];
  return { left: x - width / 2, right: x + width / 2, top: y, bottom: y + PLATE_HEIGHT };
}

describe.each([
  ["wide", WIDE],
  ["compact", COMPACT],
])("raft diagram layout, %s", (_, layout) => {
  const plates = NODE_IDS.map((id) => widestPlate(layout, id));

  it("keeps every message clear of every label plate", () => {
    for (const from of NODE_IDS) {
      for (const to of NODE_IDS) {
        if (from === to) continue;
        const { x1, y1, x2, y2 } = edgeBetween(layout, from, to);
        for (const plate of plates) {
          for (let step = 0; step <= 200; step++) {
            const x = x1 + ((x2 - x1) * step) / 200;
            const y = y1 + ((y2 - y1) * step) / 200;
            const dx = Math.max(plate.left - x, 0, x - plate.right);
            const dy = Math.max(plate.top - y, 0, y - plate.bottom);
            expect(Math.hypot(dx, dy)).toBeGreaterThan(DOT_RADIUS);
          }
        }
      }
    }
  });

  it("keeps every message outside the nodes", () => {
    for (const from of NODE_IDS) {
      for (const to of NODE_IDS) {
        if (from === to) continue;
        const { x1, y1, x2, y2 } = edgeBetween(layout, from, to, DOT_RADIUS);
        for (const node of layout.nodes) {
          for (let step = 0; step <= 200; step++) {
            const distance = Math.hypot(x1 + ((x2 - x1) * step) / 200 - node.x, y1 + ((y2 - y1) * step) / 200 - node.y);
            expect(distance).toBeGreaterThan(layout.radius + DOT_RADIUS - 0.001);
          }
        }
      }
    }
  });

  it("keeps the plates inside the drawing and off each other", () => {
    for (const [i, a] of plates.entries()) {
      expect(a.left).toBeGreaterThanOrEqual(0);
      expect(a.right).toBeLessThanOrEqual(layout.width);
      expect(a.bottom).toBeLessThanOrEqual(layout.height);
      for (const b of plates.slice(i + 1)) {
        expect(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top).toBe(true);
      }
    }
  });
});
