import { describe, expect, it } from "vitest";
import type { GraphCommand } from "../src/runtime/graphModel";
import {
  collectNodeIds,
  computeRadialLayout,
  computeViewport,
} from "../src/visualization/layout";

describe("collectNodeIds", () => {
  it("returns first-add order and ignores other commands", () => {
    const commands: GraphCommand[] = [
      { kind: "addNode", id: "A" },
      { kind: "addEdge", source: "A", target: "B" },
      { kind: "addNode", id: "B" },
      { kind: "addNode", id: "A" },
      { kind: "setNodeState", id: "A", state: "queued" },
      { kind: "clear" },
      { kind: "addNode", id: "C" },
    ];

    expect(collectNodeIds(commands)).toEqual(["A", "B", "C"]);
  });
});

describe("computeRadialLayout", () => {
  it("returns an empty map for no nodes", () => {
    expect(computeRadialLayout([]).size).toBe(0);
  });

  it("places a single node at the origin", () => {
    const positions = computeRadialLayout(["A"]);

    expect(positions.get("A")).toEqual({ x: 0, y: 0 });
  });

  it("is deterministic and places every node at the same radius", () => {
    const ids = ["A", "B", "C", "D", "E"];
    const first = computeRadialLayout(ids);
    const second = computeRadialLayout(ids);

    expect([...first.entries()]).toEqual([...second.entries()]);
    expect(first.size).toBe(ids.length);

    const radii = [...first.values()].map((point) =>
      Math.round(Math.hypot(point.x, point.y)),
    );

    expect(new Set(radii).size).toBe(1);
    expect(radii[0]).toBeGreaterThan(100);
  });

  it("starts at the top and spaces nodes around the circle", () => {
    const positions = computeRadialLayout(["A", "B", "C", "D"]);
    const a = positions.get("A");
    const b = positions.get("B");

    expect(a?.x).toBe(0);
    expect(a?.y).toBeLessThan(0);
    expect(b?.x).toBeGreaterThan(0);
    expect(b?.y).toBe(0);
  });
});

describe("computeViewport", () => {
  it("centers an empty graph", () => {
    expect(
      computeViewport(new Map(), { width: 400, height: 300 }),
    ).toEqual({ zoom: 1, pan: { x: 200, y: 150 } });
  });

  it("centers the position bounds and clamps the max zoom", () => {
    const positions = new Map([
      ["A", { x: -100, y: 0 }],
      ["B", { x: 100, y: 0 }],
    ]);

    const viewport = computeViewport(positions, { width: 400, height: 300 }, 50);

    expect(viewport.zoom).toBe(1.3);
    expect(viewport.pan).toEqual({ x: 200, y: 150 });
  });

  it("clamps the min zoom for very large graphs", () => {
    const positions = new Map([
      ["A", { x: -10000, y: -10000 }],
      ["B", { x: 10000, y: 10000 }],
    ]);

    const viewport = computeViewport(positions, { width: 400, height: 300 }, 50);

    expect(viewport.zoom).toBe(0.35);
  });

  it("falls back safely for a zero-sized canvas", () => {
    const positions = new Map([["A", { x: 0, y: 0 }]]);

    expect(computeViewport(positions, { width: 0, height: 0 })).toEqual({
      zoom: 1,
      pan: { x: 0, y: 0 },
    });
  });
});
