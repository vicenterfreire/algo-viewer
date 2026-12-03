import { describe, expect, it } from "vitest";
import { executeSnippet } from "../src/runtime/executeSnippet";

describe("executeSnippet", () => {
  it("runs graph calls and captures console output with step indexes", () => {
    const result = executeSnippet(`
graph.addNode("A");
graph.addNode("B");
graph.addEdge("A", "B");
graph.setNodeState("A", "active");
console.log("hello", 42);
`);

    expect(result.error).toBeUndefined();
    expect(result.commands).toHaveLength(4);
    expect(result.logs).toEqual([
      { level: "log", text: "hello 42", step: 4 },
    ]);
  });

  it("runs directed, weighted addEdge options", () => {
    const result = executeSnippet(`
graph.addNode("A");
graph.addNode("B");
graph.addEdge("A", "B", { directed: true, weight: 4 });
`);

    expect(result.error).toBeUndefined();
    expect(result.commands[2]).toMatchObject({
      kind: "addEdge",
      source: "A",
      target: "B",
      directed: true,
      weight: 4,
    });
  });

  it("captures warn and error levels", () => {
    const result = executeSnippet(`
console.warn("careful");
console.error("nope");
console.info("note");
`);

    expect(result.logs.map((entry) => [entry.level, entry.text])).toEqual([
      ["warn", "careful"],
      ["error", "nope"],
      ["info", "note"],
    ]);
  });

  it("formats objects, including circular ones", () => {
    const result = executeSnippet(`
const circular = { name: "loop" };
circular.self = circular;
console.log(circular);
console.log({ a: 1, b: "two" });
`);

    expect(result.logs[0]?.text).toBe('{"name":"loop","self":"[Circular]"}');
    expect(result.logs[1]?.text).toBe('{"a":1,"b":"two"}');
  });

  it("returns a friendly error with an approximate line", () => {
    const result = executeSnippet(`
const value = 1;
throw new Error("boom");
`);

    expect(result.error?.message).toBe("boom");
    expect(result.error?.line).toBe(3);
    expect(result.commands).toEqual([]);
  });

  it("surfaces graph API validation errors", () => {
    const result = executeSnippet(`
graph.addEdge("A", "B");
`);

    expect(result.error?.message).toMatch(/node "A" does not exist yet/);
  });

  it("rejects async snippets explicitly", () => {
    const result = executeSnippet("return Promise.resolve(1);");

    expect(result.error?.message).toMatch(/Async snippets are not supported/);
  });

  it("keeps commands recorded before a failure", () => {
    const result = executeSnippet(`
graph.addNode("A");
graph.addNode("A");
`);

    expect(result.error?.message).toMatch(/already exists/);
    expect(result.commands).toHaveLength(1);
  });
});
