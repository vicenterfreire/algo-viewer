import { describe, expect, it } from "vitest";
import {
  applyCommand,
  deriveGraphState,
  edgeKey,
  emptyGraphState,
  type GraphCommand,
} from "../src/runtime/graphModel";

function graphOf(...commands: GraphCommand[]) {
  return deriveGraphState(commands);
}

const addNode = (id: string, label?: string): GraphCommand => ({
  kind: "addNode",
  id,
  ...(label === undefined ? {} : { label }),
});

const addEdge = (source: string, target: string): GraphCommand => ({
  kind: "addEdge",
  source,
  target,
});

describe("edgeKey", () => {
  it("normalizes direction for the undirected graph", () => {
    expect(edgeKey("A", "B")).toBe(edgeKey("B", "A"));
    expect(edgeKey("A", "B")).toBe("A--B");
  });
});

describe("applyCommand addNode", () => {
  it("creates a default node with the id as label", () => {
    const state = graphOf(addNode("A"));

    expect(state.nodes).toEqual([
      { id: "A", label: "A", state: "default" },
    ]);
  });

  it("keeps a custom label", () => {
    const state = graphOf(addNode("A", "Start"));

    expect(state.nodes[0]).toEqual({
      id: "A",
      label: "Start",
      state: "default",
    });
  });

  it("ignores a duplicate node without losing the original label", () => {
    const state = applyCommand(graphOf(addNode("A", "Start")), addNode("A"));

    expect(state.nodes).toHaveLength(1);
    expect(state.nodes[0]?.label).toBe("Start");
  });
});

describe("applyCommand addEdge", () => {
  it("creates one undirected edge for both directions", () => {
    const state = applyCommand(
      graphOf(addNode("A"), addNode("B"), addEdge("A", "B")),
      addEdge("B", "A"),
    );

    expect(state.edges).toHaveLength(1);
    expect(state.edges[0]).toMatchObject({
      id: "A--B",
      source: "A",
      target: "B",
      state: "default",
    });
  });

  it("ignores edges with a missing endpoint", () => {
    const state = graphOf(addNode("A"), addEdge("A", "B"));

    expect(state.edges).toEqual([]);
  });

  it("ignores self loops", () => {
    const state = graphOf(addNode("A"), addEdge("A", "A"));

    expect(state.edges).toEqual([]);
  });
});

describe("applyCommand state changes", () => {
  it("updates a node state immutably", () => {
    const before = graphOf(addNode("A"));
    const after = applyCommand(before, {
      kind: "setNodeState",
      id: "A",
      state: "visited",
    });

    expect(after.nodes[0]?.state).toBe("visited");
    expect(before.nodes[0]?.state).toBe("default");
  });

  it("updates an edge state through the normalized key", () => {
    const before = graphOf(addNode("A"), addNode("B"), addEdge("A", "B"));
    const after = applyCommand(before, {
      kind: "setEdgeState",
      source: "B",
      target: "A",
      state: "active",
    });

    expect(after.edges[0]?.state).toBe("active");
    expect(before.edges[0]?.state).toBe("default");
  });

  it("ignores state changes for unknown targets", () => {
    const before = graphOf(addNode("A"));
    const after = applyCommand(before, {
      kind: "setNodeState",
      id: "Z",
      state: "visited",
    });

    expect(after).toBe(before);
  });
});

describe("applyCommand removal", () => {
  it("removes a node and its incident edges", () => {
    const state = graphOf(
      addNode("A"),
      addNode("B"),
      addNode("C"),
      addEdge("A", "B"),
      addEdge("B", "C"),
    );

    const after = applyCommand(state, { kind: "removeNode", id: "B" });

    expect(after.nodes.map((node) => node.id)).toEqual(["A", "C"]);
    expect(after.edges).toEqual([]);
  });

  it("removes a single edge using either direction", () => {
    const state = graphOf(
      addNode("A"),
      addNode("B"),
      addEdge("A", "B"),
    );

    const after = applyCommand(state, {
      kind: "removeEdge",
      source: "B",
      target: "A",
    });

    expect(after.edges).toEqual([]);
    expect(after.nodes).toHaveLength(2);
  });

  it("clears the whole graph", () => {
    const state = graphOf(addNode("A"), addNode("B"), addEdge("A", "B"));

    expect(applyCommand(state, { kind: "clear" })).toEqual(emptyGraphState);
  });
});

describe("deriveGraphState", () => {
  it("replays commands in order", () => {
    const state = graphOf(
      addNode("A"),
      addNode("B"),
      addEdge("A", "B"),
      { kind: "setNodeState", id: "A", state: "active" },
      { kind: "setNodeState", id: "A", state: "visited" },
    );

    expect(state.nodes[0]?.state).toBe("visited");
    expect(state.edges).toHaveLength(1);
  });
});
