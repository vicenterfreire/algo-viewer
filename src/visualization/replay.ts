/**
 * Adaptive replay pace: aim for a few seconds total, but never so fast that
 * steps blur or so slow that even the sample drags. Presentation only; the
 * command log stays the source of truth (ADR-0004, ADR-0005).
 */
const TARGET_DURATION_MS = 3800;
const MIN_STEP_MS = 70;
const MAX_STEP_MS = 260;

export function stepDelayMs(totalSteps: number): number {
  if (totalSteps <= 0) {
    return 0;
  }

  return Math.min(
    MAX_STEP_MS,
    Math.max(MIN_STEP_MS, Math.round(TARGET_DURATION_MS / totalSteps)),
  );
}
