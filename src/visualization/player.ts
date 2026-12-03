import type { ConsoleEntry } from "../runtime/protocol";

/** Pure cursor math for playback over a recorded command log. ADR-0008. */

export interface PlaybackState {
  step: number;
  isPlaying: boolean;
}

export function clampStep(step: number, total: number): number {
  if (!Number.isFinite(step)) {
    return 0;
  }

  return Math.min(Math.max(Math.round(step), 0), Math.max(total, 0));
}

export function stepBack(step: number, total: number): number {
  return clampStep(Math.floor(step) - 1, total);
}

export function stepForward(step: number, total: number): number {
  return clampStep(Math.floor(step) + 1, total);
}

export function isAtEnd(step: number, total: number): boolean {
  return total > 0 && step >= total;
}

/** Console lines are shown only once their recorded step has been reached. */
export function visibleConsoleLogs(
  logs: readonly ConsoleEntry[],
  cursor: number,
): ConsoleEntry[] {
  return logs.filter((entry) => entry.step <= cursor);
}

export function formatStepLabel(step: number, total: number): string {
  if (total <= 0) {
    return `${total} ${total === 1 ? "step" : "steps"}`;
  }

  return `Step ${clampStep(step, total)} / ${total}`;
}
