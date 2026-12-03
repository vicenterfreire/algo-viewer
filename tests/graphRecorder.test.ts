import { describe, expect, it } from "vitest";
import { createGraphRecorder } from "../src/runtime/graphRecorder";

describe("createGraphRecorder", () => {
  it("records calls in order and keeps state in sync", () => {
    const recorder = createGraphRecorder();

    recorder.api.addNode("A");
    recorder.api.addNode("B");
    recorder.api.addEdge("A", "B");
    recorder.api.setNodeState("A", "queued");

    expect(recorder.commands.map((command) => command.kind)).toEqual([
      "addNode",
      "addNode",
      "addEdge",
      "setNodeState",
    ]);
    expect(recorder.state.nodes).toHaveLength(2);
    expect(recorder.state.edges).toHaveLength(1);
    expect(
      recorder.state.nodes.find((node) => node.id === "A")?.state,
    ).toBe("queued");
  });

  it("accepts numeric ids by normalizing them to strings", () => {
    const recorder = createGraphRecorder();

    recorder.api.addNode(1);
    recorder.api.addNode(2);
    recorder.api.addEdge(1, 2);

    expect(recorder.state.nodes.map((node) => node.id)).toEqual(["1", "2"]);
    expect(recorder.state.edges[0]?.id).toBe("1--2");
  });

  it("rejects duplicate nodes", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");

    expect(() => recorder.api.addNode("A")).toThrow(/already exists/);
    expect(recorder.commands).toHaveLength(1);
  });

  it("rejects empty ids", () => {
    const recorder = createGraphRecorder();

    expect(() => recorder.api.addNode("   ")).toThrow(/non-empty/);
  });

  it("rejects edges with a missing endpoint and names it", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");

    expect(() => recorder.api.addEdge("A", "B")).toThrow(
      /node "B" does not exist yet/,
    );
  });

  it("rejects self loops", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");

    expect(() => recorder.api.addEdge("A", "A")).toThrow(/to itself/);
  });

  it("quietly ignores a duplicate undirected edge", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");
    recorder.api.addNode("B");
    recorder.api.addEdge("A", "B");
    recorder.api.addEdge("B", "A");

    expect(recorder.commands).toHaveLength(3);
    expect(recorder.state.edges).toHaveLength(1);
  });

  it("rejects removing or restyling unknown nodes", () => {
    const recorder = createGraphRecorder();

    expect(() => recorder.api.removeNode("Z")).toThrow(/does not exist/);
    expect(() =>
      recorder.api.setNodeState("Z", "visited"),
    ).toThrow(/does not exist/);
  });

  it("rejects unknown states with a helpful list", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");

    expect(() =>
      recorder.api.setNodeState("A", "done" as never),
    ).toThrow(/default, queued, active, visited/);
  });

  it("rejects removing an unknown edge", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");
    recorder.api.addNode("B");

    expect(() => recorder.api.removeEdge("A", "B")).toThrow(/does not exist/);
  });

  it("records directed and weighted edges", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");
    recorder.api.addNode("B");
    recorder.api.addEdge("A", "B", { directed: true, weight: 4 });

    expect(recorder.commands[2]).toEqual({
      kind: "addEdge",
      source: "A",
      target: "B",
      directed: true,
      weight: 4,
    });
    expect(recorder.state.edges[0]).toMatchObject({
      id: "A->B",
      directed: true,
      weight: 4,
      label: "4",
    });
  });

  it("keeps both directions and the undirected edge", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");
    recorder.api.addNode("B");
    recorder.api.addEdge("A", "B");
    recorder.api.addEdge("A", "B", { directed: true });
    recorder.api.addEdge("B", "A", { directed: true });
    recorder.api.addEdge("A", "B", { directed: true });

    expect(recorder.state.edges.map((edge) => edge.id)).toEqual([
      "A--B",
      "A->B",
      "B->A",
    ]);
    expect(recorder.commands).toHaveLength(5);
  });

  it("resolves removeEdge and setEdgeState to the directed edge first", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");
    recorder.api.addNode("B");
    recorder.api.addEdge("A", "B");
    recorder.api.addEdge("A", "B", { directed: true });
    recorder.api.setEdgeState("A", "B", "visited");

    expect(
      recorder.state.edges.find((edge) => edge.id === "A->B")?.state,
    ).toBe("visited");
    expect(
      recorder.state.edges.find((edge) => edge.id === "A--B")?.state,
    ).toBe("default");

    recorder.api.removeEdge("A", "B");

    expect(recorder.state.edges.map((edge) => edge.id)).toEqual(["A--B"]);
  });

  it("rejects invalid edge options with friendly messages", () => {
    const recorder = createGraphRecorder();
    recorder.api.addNode("A");
    recorder.api.addNode("B");

    expect(() =>
      recorder.api.addEdge("A", "B", { directed: "yes" as never }),
    ).toThrow(/must be true or false/);
    expect(() =>
      recorder.api.addEdge("A", "B", { weight: Number.NaN }),
    ).toThrow(/finite number/);
    expect(() =>
      recorder.api.addEdge("A", "B", { weight: Number.POSITIVE_INFINITY }),
    ).toThrow(/finite number/);
    expect(recorder.commands).toHaveLength(2);
  });

  it("clears once, and only records non-empty clears", () => {
    const recorder = createGraphRecorder();
    recorder.api.clear();
    expect(recorder.commands).toHaveLength(0);

    recorder.api.addNode("A");
    recorder.api.clear();
    recorder.api.clear();

    expect(recorder.commands.map((command) => command.kind)).toEqual([
      "addNode",
      "clear",
    ]);
    expect(recorder.state.nodes).toHaveLength(0);
  });
});
