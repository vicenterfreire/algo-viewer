import { describe, expect, it } from "vitest";
import { appendTextBlock } from "../src/utils/text";

describe("appendTextBlock", () => {
  it("returns the original document for an empty block", () => {
    expect(appendTextBlock("code", "")).toBe("code");
  });

  it("writes a block directly into an empty document", () => {
    expect(appendTextBlock("", 'graph.addNode("A");')).toBe(
      'graph.addNode("A");\n',
    );
  });

  it("separates blocks with a blank line", () => {
    expect(appendTextBlock('console.log("hi");', 'graph.addNode("A");')).toBe(
      'console.log("hi");\n\ngraph.addNode("A");\n',
    );
  });

  it("does not add redundant leading newlines", () => {
    expect(appendTextBlock("code\n", 'graph.addNode("A");')).toBe(
      'code\n\ngraph.addNode("A");\n',
    );
    expect(appendTextBlock("code\n\n", 'graph.addNode("A");')).toBe(
      'code\n\ngraph.addNode("A");\n',
    );
  });
});
