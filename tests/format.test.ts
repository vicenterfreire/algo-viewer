import { describe, expect, it } from "vitest";
import { formatDuration } from "../src/utils/format";

describe("formatDuration", () => {
  it("handles sub-millisecond and zero durations", () => {
    expect(formatDuration(0)).toBe("<1ms");
    expect(formatDuration(0.4)).toBe("<1ms");
  });

  it("shows rounded milliseconds under a second", () => {
    expect(formatDuration(42.4)).toBe("42ms");
    expect(formatDuration(999)).toBe("999ms");
  });

  it("switches to seconds at one second and above", () => {
    expect(formatDuration(1500)).toBe("1.5s");
    expect(formatDuration(3020)).toBe("3.0s");
  });

  it("falls back safely for non-finite input", () => {
    expect(formatDuration(Number.NaN)).toBe("<1ms");
  });
});
