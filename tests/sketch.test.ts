import { describe, expect, it } from "vitest";
import {
  createSketchState,
  generateSketchCode,
  sketchReducer,
  toSketchCommands,
  toSketchPositions,
  type SketchState,
} from "../src/visualization/sketch";

function addNodes(state: SketchState, count: number): SketchState {
  return Array.from({ length: count }, (_, index): number => index).reduce<SketchState>(
    (current, index) =>
      sketchReducer(current, {
        type: "addNode",
        position: { x: index * 40, y: index * 20 },
      }),
    state,
  );
}

describe("sketchReducer", () => {
  it("adds nodes with sequential ids at rounded positions", () => {
    const state = sketchReducer(createSketchState(), {
      type: "addNode",
      position: { x: 12.6, y: -8.2 },
    });

    expect(state.present.nodes).toEqual([
      { id: "A", position: { x: 13, y: -8 } },
    ]);
    expect(state.past).toHaveLength(1);
    expect(state.future).toEqual([]);
  });

  it("continues with numbered ids after Z", () => {
    const state = addNodes(createSketchState(), 28);

    expect(state.present.nodes.map((node) => node.id)).toEqual([
      ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
      "N27",
      "N28",
    ]);
  });

  it("adds an undirected edge only between existing, distinct nodes", () => {
    const withNodes = addNodes(createSketchState(), 2);
    const withEdge = sketchReducer(withNodes, {
      type: "addEdge",
      source: "A",
      target: "B",
    });

    expect(withEdge.present.edges).toEqual([{ source: "A", target: "B" }]);
    expect(
      sketchReducer(withEdge, {
        type: "addEdge",
        source: "A",
        target: "A",
      }),
    ).toBe(withEdge);
    expect(
      sketchReducer(withEdge, {
        type: "addEdge",
        source: "A",
        target: "missing",
      }),
    ).toBe(withEdge);
  });

  it("treats reversed pairs as the same undirected edge", () => {
    const withNodes = addNodes(createSketchState(), 2);
    const withEdge = sketchReducer(withNodes, {
      type: "addEdge",
      source: "A",
      target: "B",
    });
    const reversed = sketchReducer(withEdge, {
      type: "addEdge",
      source: "B",
      target: "A",
    });

    expect(reversed).toBe(withEdge);
    expect(reversed.present.edges).toHaveLength(1);
  });

  it("undoes and redoes edits without losing history", () => {
    const added = addNodes(createSketchState(), 2);
    const connected = sketchReducer(added, {
      type: "addEdge",
      source: "A",
      target: "B",
    });
    const undone = sketchReducer(connected, { type: "undo" });
    const redone = sketchReducer(undone, { type: "redo" });

    expect(undone.present.edges).toHaveLength(0);
    expect(undone.present.nodes).toHaveLength(2);
    expect(undone.future).toHaveLength(1);
    expect(redone.present.edges).toEqual([{ source: "A", target: "B" }]);
    expect(redone.past).toHaveLength(3);
    expect(redone.future).toEqual([]);
  });

  it("ignores undo/redo at the ends of history", () => {
    const empty = createSketchState();
    const added = addNodes(empty, 1);

    expect(sketchReducer(empty, { type: "undo" })).toBe(empty);
    expect(sketchReducer(added, { type: "redo" })).toBe(added);
  });

  it("clears the sketch as one undoable action", () => {
    const withNodes = addNodes(createSketchState(), 2);
    const cleared = sketchReducer(withNodes, { type: "clear" });
    const undone = sketchReducer(cleared, { type: "undo" });

    expect(cleared.present).toEqual({ nodes: [], edges: [] });
    expect(undone.present.nodes).toHaveLength(2);
  });
});

describe("sketch output", () => {
  it("exposes sketch positions as a position map", () => {
    const state = addNodes(createSketchState(), 2);

    expect(toSketchPositions(state).get("B")).toEqual({ x: 40, y: 20 });
  });

  it("emits node commands before edge commands", () => {
    const withNodes = addNodes(createSketchState(), 2);
    const state = sketchReducer(withNodes, {
      type: "addEdge",
      source: "A",
      target: "B",
    });

    expect(toSketchCommands(state)).toEqual([
      { kind: "addNode", id: "A" },
      { kind: "addNode", id: "B" },
      { kind: "addEdge", source: "A", target: "B" },
    ]);
  });

  it("generates ordered, editable graph API calls", () => {
    const withNodes = addNodes(createSketchState(), 3);
    const state = [
      ["A", "B"],
      ["B", "C"],
    ].reduce(
      (current, [source, target]) =>
        sketchReducer(current, { type: "addEdge", source, target }),
      withNodes,
    );

    expect(generateSketchCode(state)).toBe(
      [
        'graph.addNode("A");',
        'graph.addNode("B");',
        'graph.addNode("C");',
        'graph.addEdge("A", "B");',
        'graph.addEdge("B", "C");',
      ].join("\n"),
    );
  });

  it("generates no code for an empty sketch", () => {
    expect(generateSketchCode(createSketchState())).toBe("");
  });
});
