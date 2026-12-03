# ADR-0005: MVP Scope and Experience — Code-Driven "Run and Show"

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** User approved run-and-show (option A), code-driven graph (A),
  and an undirected/unweighted MVP (A), with playback kept as a follow-up.

## Context

The product is a two-panel learning sandbox: algorithm code on the left, graph
on the right. The MVP must prove the loop "write code → press Run → watch the
graph" without overbuilding an interactive graph editor or a full debugger.
The user wants a dev-tool look that is cozy enough for a first encounter with
data structures.

## Decision

MVP behavior:

1. The graph is **entirely code-driven**. No adding, dragging, or deleting
   nodes in the canvas.
2. Pressing **Run** (or `Ctrl/Cmd + Enter`) executes the snippet in the worker.
   There is no run-on-keystroke mode.
3. When the run completes, the UI **replays the command log** with a short
   animation (adaptive pace, roughly 2–5 seconds), then leaves the final state
   on screen. This reads as "showing the algorithm working" without requiring a
   live debugger.
4. A successful run reports duration, step count, and console output. Failures
   show a friendly message, approximate line, and stop the replay.
5. The graph stays stable during replay: positions are computed once for all
   nodes that ever appear, and the viewport is set once. No layout jitter.
6. A **BFS sample** is preloaded so the first action can be Run, not typing.
7. Step-by-step playback, directed/weighted graphs, and visual editing are out
   of scope. The log design keeps playback possible later (see ADR-0004).

Visual direction (details in `docs/design/visual-direction.md`):

- Deep slate background, soft borders, teal/amber state accents.
- Monospace code, calm sans-serif UI labels.
- Generous rounding and spacing; legend instead of axes/chrome.
- Empty graph state includes a gentle hint instead of a blank canvas.

## Consequences

- The feature is shippable as a static site with no backend.
- Replay pace is a presentation concern; the command log remains the source of
  truth.
- Users cannot build a graph by hand, which is the intended focus for now.
- Adding playback later is a UI feature over existing data.

## Alternatives Considered

- **Live execution while typing**: responsive but unsafe/noisy with incomplete
  code; rejected for MVP.
- **Run and show only the final graph**: simplest, but loses the "working"
  feeling the product is about.
- **Full interactive graph editor**: richer, but conflicts with the code-first
  learning goal and expands scope substantially.
- **Directed + weighted graphs in MVP**: more complete, but more API, styling,
  and teaching surface than needed to validate the concept.

## Diagram (Mermaid)

```mermaid
flowchart LR
  A[Edit code] --> B[Run / Ctrl+Enter]
  B --> C[Worker executes snippet]
  C -->|command log + logs| D[Replay commands]
  D --> E[Animated graph + console]
  C -->|error| F[Friendly error banner]
  F --> A
  E --> G[Final state remains]
  G -->|edit again| A
```
