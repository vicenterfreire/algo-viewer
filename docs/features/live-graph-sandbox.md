# Feature: Live Graph Sandbox (MVP)

## 1. Overview

A single page with two panels:

- **Left:** a JavaScript code editor with BFS and Dijkstra samples.
- **Right:** a node-edge graph canvas that animates the algorithm's commands.

The user presses **Run** (`Ctrl/Cmd + Enter`). The snippet executes in a Web
Worker against a small `graph` API, returns an ordered command log, and the UI
replays that log on the canvas while console output appears below the editor.
After the first pass, a playback bar steps forward/backward, pauses, and scrubs
through the recorded history; console output follows the cursor. Edges can be
directed and weighted. A Sketch mode can build graph structure by mouse and
insert editable `graph` calls into the editor.

Related decisions: ADR-0001 (stack), ADR-0002 (rendering), ADR-0003 (worker),
ADR-0004 (API contract), ADR-0005 (MVP scope/UX), ADR-0006 (editor),
ADR-0007 (quality gates), ADR-0008 (step playback), ADR-0009 (edge options),
ADR-0010 (sketch-to-code editing).

## 2. User value / problem solved

Learning graph algorithms is abstract. Reading BFS pseudocode does not show why
the queue matters or how "visited" spreads. This tool closes the loop between
code and picture: write real JavaScript, watch the graph change, see the
console, and recover from errors without leaving the page. Directed and
weighted edges extend the same loop to shortest-path algorithms such as
Dijkstra. Sketch mode lowers the typing barrier: draw a small graph, insert the
generated calls, then finish the algorithm around them.

## 3. Scope (in / out)

### In

- Vite + React + TypeScript single-page app.
- CodeMirror editor with JavaScript highlighting and line numbers.
- Preloaded BFS and Dijkstra samples with a sample picker in the editor header.
- Worker execution with a 3 second timeout and friendly errors.
- `graph` API: addNode, addEdge, removeNode, removeEdge, setNodeState,
  setEdgeState, clear.
- Per-edge options: `directed`, `weight`, and `label`; arrows and weight labels.
- Node states: default, queued, active, visited.
- Edge states: default, active, visited.
- Command log replay with adaptive pacing and stable layout.
- Step playback: play/pause, previous/next, scrubber, step counter.
- Keyboard playback: `←`/`→` step, `Space` play/pause (outside the editor).
- Console output from `console.log/warn/error`, filtered by playback cursor.
- Status bar: idle, running, done (duration + steps), error.
- Run via button and `Ctrl/Cmd + Enter`.
- Empty-canvas hint and state legend.
- Sketch-to-code mode: click to add nodes, drag to connect, undo/redo/clear,
  then insert editable `graph.addNode` / `graph.addEdge` calls.
- Responsive layout: side by side on wide screens, stacked on narrow.
- Docs, ADRs, tests, pre-commit hook.

### Out

- Breakpoints, call-stack inspection, or a line-by-line JS debugger.
- Live bidirectional canvas editing or dragging nodes to move them. Sketch mode
  only generates code; it never mutates the current run.
- Directed/weighted options inside the sketch toolbar; add those in code.
- Persistence, sharing, accounts, backend.
- Async snippets or multiple files.
- Autocomplete for the `graph` API.
- Full sandbox security against hostile code.

## 4. Dependencies

- React 19, Vite 6+, TypeScript 5+.
- Cytoscape.js.
- CodeMirror 6 packages.
- Vitest.

No runtime services. User code is untrusted in intent but not hostile in
threat model (see ADR-0003).

## 5. Task breakdown (minor tasks)

| Task | Title | Scope |
|---|---|---|
| TASK-001 | Governance bootstrap | Rules, ADRs, feature doc, context/index, hook |
| TASK-002 | App scaffold | Vite/React/TS config, shell layout, base styles |
| TASK-003 | Editor panel | CodeMirror wrapper, sample code, keyboard run |
| TASK-004 | Sandbox runtime | Protocol, pure reducer, recorder, worker, runner, tests |
| TASK-005 | Graph visualization | Cytoscape adapter, radial layout, replay, tests |
| TASK-006 | Run orchestration | Wire run flow, status, console, error banner, polish |
| TASK-007 | Step playback | Play/pause/prev/next/scrub over the command log |
| TASK-008 | Directed/weighted | Per-edge flags, arrows, weights, Dijkstra sample |
| TASK-009 | Visual editing | Sketch graph on canvas, insert generated graph calls |

Detailed status lives in `CONTEXT.md`.

## 6. Acceptance criteria

1. `npm install && npm run dev` serves the app; the editor shows the BFS sample.
2. Clicking Run (or `Ctrl/Cmd + Enter`) executes the sample and animates the
   graph; the final image shows every visited node in the visited style.
3. Console lines from the sample appear under the editor.
4. Status shows duration and step count after a run.
5. An infinite loop (`while (true) {}`) stops after ~3s with a timeout message
   and the UI stays responsive.
6. Calling `graph.addEdge("A", "Z")` without node Z shows a friendly error; no
   partial replay runs.
7. Adding the same undirected edge in both directions renders one edge.
8. Adding a node twice shows a friendly error.
9. Running a new snippet resets the canvas and layout is stable while animating.
10. Narrow viewport (< 900px) stacks editor above graph without horizontal
    scrolling.
11. `npm run verify` passes; `npm run build` succeeds.
12. `CODE_INDEX.md`, `CONTEXT.md`, and diagrams match the code.
13. Playback controls appear after a run: play/pause, previous/next, scrubber,
    and a "Step k / N" label; seeking pauses playback; play at the end restarts.
14. Stepping backward rebuilds the prefix of the command log, so the graph and
    node/edge states match that step.
15. Console lines are limited to entries whose `step <= cursor`; the count
    reads "k / N lines" while paused mid-run.
16. `←`/`→` and `Space` control playback when focus is outside the editor and
    form controls.
17. Running again resets the cursor to 0 and autoplays the new log.
18. `graph.addEdge("A", "B", { directed: true, weight: 4 })` draws an arrow and
    labels the edge with `4` when no label is given.
19. Undirected `A--B`, directed `A->B`, and directed `B->A` are distinct; the
    first two can coexist in one run.
20. `removeEdge(from, to)` and `setEdgeState(from, to, state)` act on the exact
    directed edge first, then the undirected edge.
21. Invalid `directed` or `weight` values stop the run with a short message.
22. Selecting a sample replaces the editor code and resets the run, graph,
    console, and playback cursor.
23. The graph header has a Sketch toggle. Entering sketch mode leaves the
    current code, run, console, and playback cursor untouched.
24. In sketch mode, clicking empty canvas adds the next node (`A`, `B`, …) at
    that point; dragging node to node adds one undirected edge. Self-edges and
    duplicate undirected pairs are ignored.
25. Undo and redo walk sketch history; Clear empties the sketch and is itself
    undoable. Playback controls are disabled while sketching.
26. Insert into editor appends `graph.addNode(...)` calls first, then
    `graph.addEdge(...)` calls, as editable JavaScript. Existing code is not
    rewritten or deduplicated, and CodeMirror undo history is preserved.
27. Leaving sketch mode restores the run at the same playback cursor. The
    worker, command log, reducer, and playback behavior are unchanged.
28. Generated calls for two nodes and one edge run as 3 steps; desktop and
    390px mobile layouts have no horizontal overflow and a clean console.

## 6a. Acceptance evidence

### MVP closeout — 2026-12-03, `feature/mvp-graph-sandbox`

| Check | Result |
|---|---|
| `npm run verify` | Pass — type-check clean, 49 tests across 6 files |
| `npm run build` | Pass — static bundle + worker chunk emitted; >500 kB warning accepted for MVP |
| Sample run (desktop 1440×900) | "Done in 17ms · 58 steps", 9 console lines, canvas mounted |
| Error run (`graph.addEdge("A","B")`) | `Line ~1: Cannot connect "A" to "B": node "A" does not exist yet.` Previous 58-step graph preserved |
| Timeout run (`while (true) {}`) | `Stopped after 3s. The snippet may contain a loop that never ends.` UI stayed responsive |
| Browser console | No errors (favicon added in `public/favicon.svg`) |
| Mobile (390×844) | 0px horizontal overflow, editor stacked above graph, sample run completes |

Method: temporary headless Edge run via `playwright-core` (installed with
`--no-save --no-package-lock` and removed afterwards). Canvas rendering itself
is verified visually rather than by unit tests, per ADR-0002 and ADR-0007.

### Step playback — 2026-12-03, `feature/step-playback`

| Check | Result |
|---|---|
| `npm run verify` | Pass — type-check clean, 55 tests across 7 files |
| `npm run build` | Pass — bundle 1,186 kB (gzip 383 kB); warning accepted |
| Autoplay after Run | Advances from 0, label "Step k / 58", stops at 58 |
| Pause | Cursor held at step 3 across a 700 ms wait |
| Next / previous | 3 → 4 → 3 → 2; previous disabled only at step 0 |
| Scrubber | Home → "Step 0 / 58", End → "Step 58 / 58" |
| Console filtering | Cursor 0: "0 / 9 lines", "No console output at this step."; cursor 58: 9 lines |
| Keyboard | `←` → 57 and pauses; `→` → 58; `Space` restarts from 0 and plays |
| Re-run | Cursor resets to 0 and autoplays (step 6 after 500 ms) |
| Browser console | No errors |

### Directed and weighted edges — 2026-12-03, `feature/directed-weighted`

| Check | Result |
|---|---|
| `npm run verify` | Pass — type-check clean, 68 tests across 7 files |
| `npm run build` | Pass — bundle 1,189.96 kB (gzip 384.53 kB); warning accepted |
| BFS regression | 7 nodes, 6 edges, all undirected (`target-arrow-shape: none`), 58 steps, 9 console lines |
| Sample picker reset | Selecting Dijkstra sets status "Ready", playback "no run yet", console "quiet", graph 0 nodes / 0 edges |
| Dijkstra graph | 5 nodes, 6 directed edges; every edge has class `directed` and `target-arrow-shape: triangle` |
| Dijkstra weights | Edge labels are `4, 2, 1, 5, 8, 3` for `A->B, A->C, C->B, B->D, C->D, D->E` |
| Edge state colors | All visited edges use the teal arrow color (`rgb(91, 214, 196)`), and all five nodes end `visited` |
| Dijkstra playback | 40 steps, 13 console lines at the end |
| Mobile (390×844) | 0px horizontal overflow; sample picker is 168px wide and stays inside the header |
| Browser console | No errors on desktop or mobile |

### Sketch-to-code editing — 2026-12-04, `feature/visual-graph-editing`

| Check | Result |
|---|---|
| `npm run verify` | Pass — type-check clean, 83 tests across 9 files |
| `npm run build` | Pass — bundle 1,194.88 kB (gzip 385.99 kB); warning accepted |
| Sketch gestures | Entering sketch mode, clicking two empty-canvas points, and dragging node A to B produced a two-node, one-edge sketch |
| History | Undo enabled after the first node; redo enabled after undo and disabled after redo; Clear disabled Insert and undoing Clear restored it |
| Code generation | Insert appended `graph.addNode("A")`, `graph.addNode("B")`, `graph.addEdge("A", "B")` in that order and showed the review hint |
| Generated run | Replacing the editor with the generated block produced "Done" and `Step 3 / 3` |
| Playback restoration | Leaving sketch mode re-enabled playback controls for the current run |
| Mobile (390×844) | 0px horizontal overflow; Sketch toggle and toolbar fit inside the panel |
| Browser console | No errors on desktop or mobile |

Method: temporary headless Edge run via `playwright-core` (installed with
`--no-save --no-package-lock` and removed afterwards).

## 7. Mermaid diagrams

### Architecture

```mermaid
flowchart LR
  subgraph UI["React UI (main thread)"]
    APP[App state + run orchestration]
    PL[Playback state + timer]
    ED[CodeEditorPanel]
    TB[Toolbar / Run button]
    SB[Status bar]
    CON[Console]
    GP[GraphViewPanel]
    PC[PlaybackControls]
    SP[Sample picker]
  end
  subgraph Samples["Sample registry"]
    SMP[BFS + Dijkstra snippets]
  end
  subgraph Worker["Web Worker (3s timeout)"]
    API[GraphRecorder API + validation]
    RED[Pure graph reducer]
    LOG[Command log + console entries]
  end
  subgraph Viz["Visualization"]
    LAY[Radial layout]
    REN[Cytoscape adapter]
    SK[Sketch state + code generator]
  end

  ED -->|code string| APP
  SMP --> SP
  SP -->|sample selection| APP
  APP -->|code| ED
  TB -->|run| APP
  APP -->|postMessage code| API
  API --> RED
  API --> LOG
  LOG -->|done| APP
  APP --> PL
  PL -->|cursor| GP
  PL -->|cursor| CON
  PC -->|seek / play| PL
  APP --> CON
  APP --> SB
  APP -->|commands + run id| GP
  APP -->|insertBlock| ED
  GP --> PC
  GP --> LAY
  GP --> REN
  GP --> SK
  SK -->|generated graph calls| APP
  REN -->|arrows, weights, state colors| CANVAS[(Graph canvas)]
```

### Run flow

```mermaid
flowchart TD
  A[User edits code] --> B{Run pressed?}
  B -->|no| A
  B -->|yes| C[Cancel previous replay]
  C --> D[Status: running]
  D --> E[Create worker, start 3s timer]
  E --> F[Execute snippet]
  F --> G{Threw or timeout?}
  G -->|yes| H[Terminate worker, show friendly error]
  G -->|no| I[Receive commands + logs]
  I --> J[Compute radial positions for all touched nodes]
  J --> K[Reset cursor to 0 and autoplay]
  K --> L[Render console + status done]
  L --> N[User can pause / step / scrub]
  N --> O[Console and graph follow cursor]
  H --> M[Keep last graph, status error]
```

### Playback state

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Running: Run
  Running --> Playing: commands received
  Running --> Error: throw / timeout
  Playing --> Paused: pause / seek
  Paused --> Playing: play
  Playing --> Finished: cursor = N
  Finished --> Playing: play (restart at 0)
  Paused --> Paused: prev / next / scrub
  Finished --> Paused: prev / scrub
  Paused --> Running: Run again
  Finished --> Running: Run again
  Error --> Running: Run again
```

### Sketch flow

```mermaid
flowchart LR
  T[Sketch toggle] --> G[Click canvas / drag node to node]
  G --> S[Pure sketch reducer + history]
  S --> V[Render sketch]
  S --> C[Generate graph calls]
  C --> I[Insert into editor]
  I --> E[Editable JavaScript]
  E --> R[Run + command log]
  S -. never mutates .-> P[Current run / playback]
```
