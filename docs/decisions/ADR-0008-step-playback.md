# ADR-0008: Step-by-Step Playback

- **Status:** Accepted
- **Date:** 2026-12-03
- **Approval:** User approved "full controls" for TASK-007 on 2026-12-03.

## Context

The MVP replays the recorded command log once after a run, then leaves the final
graph on screen. Because every command is ordered and every console line has a
`step` index (ADR-0004), the data needed to inspect any moment of a run already
exists. Learners should be able to pause and move through that history instead
of watching a single pass.

The user approved the full control set: step forward/backward, play/pause, a
scrubber, a step counter, and console output synchronized with the cursor.

## Decision

1. `App` owns `PlaybackState = { cursor, isPlaying }`. A successful run resets
   `cursor` to 0 and starts autoplay; the timer uses the existing adaptive
   `stepDelayMs` and stops at the last step.
2. `PlaybackControls` renders under the graph canvas: previous, play/pause,
   next, a `0…N` range scrubber, and a "Step k / N" readout. Any seek pauses
   playback. Pressing play at the end restarts from step 0.
3. Keyboard shortcuts are active when focus is not in the editor or a form
   control: `←`/`→` step, `Space` toggles play/pause.
4. `GraphViewPanel` reconciles the canvas from the previous cursor: forward
   movement applies only the new commands; backward or non-adjacent jumps
   reset and replay the prefix `commands.slice(0, cursor)`. Positions are
   computed once per run, so seeking never re-layouts the graph.
5. `ConsolePanel` receives only entries whose `step <= cursor`, so console
   output stays in sync with the picture.
6. Pure cursor helpers (`clampStep`, `stepBack`, `stepForward`,
   `visibleConsoleLogs`, `formatStepLabel`) live in
   `src/visualization/player.ts` and are unit-tested in Node. React owns only
   timing and props.

## Consequences

- Backward seeks are O(n) in the number of commands; run logs are small enough
  that prefix replay is simpler than maintaining a snapshot per step.
- The Cytoscape adapter needs no playback awareness; it still only applies
  commands. This preserves the React-free visualization core (ADR-0002).
- A single timer in `App` replaces the old replay timer in `GraphViewPanel`, so
  there is one source of truth for playback state.
- Console output before step 0 (a `console.log` before any graph call) remains
  visible at cursor 0 because its `step` is 0.
- A real line-by-line debugger (breakpoints, call stack) is still out of scope;
  this is playback over recorded graph events.

## Alternatives Considered

- **Snapshots per step**: instant random access but larger state and duplicate
  reducer logic in the UI.
- **Incremental-only playback**: cheap, but cannot go backward, which defeats
  the learning goal.
- **Full JS interpreter with breakpoints**: powerful, but far beyond the MVP
  contract and needs a new execution ADR.
- **Controls inside `GraphViewPanel` only**: simpler locally, but the console
  needs the cursor, so state would have to be lifted anyway.

## Diagram (Mermaid)

```mermaid
stateDiagram-v2
  [*] --> Ready: run completes
  Ready --> Playing: autoplay
  Playing --> Paused: pause / seek
  Paused --> Playing: play
  Playing --> Finished: cursor = N
  Finished --> Playing: play (restart at 0)
  Paused --> Paused: prev / next / scrub
  Finished --> Paused: prev / scrub
```
