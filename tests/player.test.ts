import { describe, expect, it } from "vitest";
import type { ConsoleEntry } from "../src/runtime/protocol";
import {
  clampStep,
  formatStepLabel,
  isAtEnd,
  stepBack,
  stepForward,
  visibleConsoleLogs,
} from "../src/visualization/player";

const lines: ConsoleEntry[] = [
  { level: "log", text: "before", step: 0 },
  { level: "log", text: "after first", step: 1 },
  { level: "warn", text: "later", step: 5 },
];

describe("clampStep", () => {
  it("keeps a step inside the command range", () => {
    expect(clampStep(-4, 10)).toBe(0);
    expect(clampStep(3, 10)).toBe(3);
    expect(clampStep(99, 10)).toBe(10);
  });

  it("rounds fractional scrubber values and handles empty runs", () => {
    expect(clampStep(4.6, 10)).toBe(5);
    expect(clampStep(5, 0)).toBe(0);
    expect(clampStep(Number.NaN, 10)).toBe(0);
  });
});

describe("stepBack / stepForward", () => {
  it("moves one step and stops at the boundaries", () => {
    expect(stepForward(0, 3)).toBe(1);
    expect(stepForward(3, 3)).toBe(3);
    expect(stepBack(3, 3)).toBe(2);
    expect(stepBack(0, 3)).toBe(0);
  });
});

describe("isAtEnd", () => {
  it("detects the final step for non-empty runs", () => {
    expect(isAtEnd(3, 3)).toBe(true);
    expect(isAtEnd(2, 3)).toBe(false);
    expect(isAtEnd(0, 0)).toBe(false);
  });
});

describe("visibleConsoleLogs", () => {
  it("shows lines whose recorded step is at or before the cursor", () => {
    expect(visibleConsoleLogs(lines, 0).map((line) => line.text)).toEqual([
      "before",
    ]);
    expect(visibleConsoleLogs(lines, 1).map((line) => line.text)).toEqual([
      "before",
      "after first",
    ]);
    expect(visibleConsoleLogs(lines, 4)).toHaveLength(2);
    expect(visibleConsoleLogs(lines, 5)).toHaveLength(3);
  });
});

describe("formatStepLabel", () => {
  it("reads as a cursor for non-empty runs and a total for empty ones", () => {
    expect(formatStepLabel(0, 8)).toBe("Step 0 / 8");
    expect(formatStepLabel(8, 8)).toBe("Step 8 / 8");
    expect(formatStepLabel(0, 0)).toBe("0 steps");
    expect(formatStepLabel(0, 1)).toBe("Step 0 / 1");
    expect(formatStepLabel(1, 1)).toBe("Step 1 / 1");
  });
});
