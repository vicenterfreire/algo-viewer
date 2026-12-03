import { describe, expect, it } from "vitest";
import { stepDelayMs } from "../src/visualization/replay";

describe("stepDelayMs", () => {
  it("returns zero without steps", () => {
    expect(stepDelayMs(0)).toBe(0);
  });

  it("caps the pace for short runs", () => {
    expect(stepDelayMs(10)).toBe(260);
  });

  it("scales for medium runs", () => {
    expect(stepDelayMs(50)).toBe(76);
  });

  it("floors the pace for long runs", () => {
    expect(stepDelayMs(200)).toBe(70);
  });
});
