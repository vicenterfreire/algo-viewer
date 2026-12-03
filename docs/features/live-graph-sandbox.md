# Feature: Live Graph Sandbox (MVP)

## 1. Overview

A single page with two panels:

- **Left:** a JavaScript code editor preloaded with a BFS example.
- **Right:** a node-edge graph canvas that animates the algorithm's commands.

The user presses **Run** (`Ctrl/Cmd + Enter`). The snippet executes in a Web
Worker against a small `graph` API, returns an ordered command log, and the UI
replays that log on the canvas while console output appears below the editor.

Related decisions: ADR-0001 (stack), ADR-0002 (rendering), ADR-0003 (worker),
ADR-0004 (API contract), ADR-0005 (MVP scope/UX), ADR-0006 (editor),
ADR-0007 (quality gates).

## 2. User value / problem solved

Learning graph algorithms is abstract. Reading BFS pseudocode does not show why
the queue matters or how "visited" spreads. This tool closes the loop between
code and picture: write real JavaScript, watch the graph change, see the
console, and recover from errors without leaving the page.

The MVP validates the core loop before investing in playback, directed graphs,
or visual editing.

## 3. Scope (in / out)

### In

- Vite + React + TypeScript single-page app.
- CodeMirror editor with JavaScript highlighting and line numbers.
- Preloaded BFS sample that builds a small undirected graph.
- Worker execution with a 3 second timeout and friendly errors.
- `graph` API: addNode, addEdge, removeNode, removeEdge, setNodeState,
  setEdgeState, clear.
- Node states: default, queued, active, visited.
- Edge states: default, active, visited.
- Command log replay with adaptive pacing and stable layout.
- Console output from `console.log/warn/error` (indexed by step).
- Status bar: idle, running, done (duration + steps), error.
- Run via button and `Ctrl/Cmd + Enter`.
- Empty-canvas hint and state legend.
- Responsive layout: side by side on wide screens, stacked on narrow.
- Docs, ADRs, tests, pre-commit hook.

### Out

- Step-by-step playback/scrubbing (designed for, not built).
- Directed or weighted graphs.
- Editing the graph by mouse; dragging nodes.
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
| TASK-007 | Step playback | Play/pause/scrub over the command log (future) |
| TASK-008 | Directed/weighted | Arrows, weights, API extension (future) |
| TASK-009 | Visual editing | Canvas-driven graph building (future) |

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

## 6a. Acceptance evidence (MVP closeout)

Recorded 2026-12-03 on `feature/mvp-graph-sandbox`.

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

## 7. Mermaid diagrams

### Architecture

```mermaid
flowchart LR
  subgraph UI["React UI (main thread)"]
    APP[App state + run orchestration]
    ED[CodeEditorPanel]
    TB[Toolbar / Run button]
    SB[Status bar]
    CON[Console]
    GP[GraphViewPanel]
  end
  subgraph Worker["Web Worker (3s timeout)"]
    API[GraphRecorder API + validation]
    RED[Pure graph reducer]
    LOG[Command log + console entries]
  end
  subgraph Viz["Visualization"]
    LAY[Radial layout]
    REN[Cytoscape adapter]
  end

  ED -->|code string| APP
  TB -->|run| APP
  APP -->|postMessage code| API
  API --> RED
  API --> LOG
  LOG -->|done| APP
  APP --> CON
  APP --> SB
  APP -->|commands + run id| GP
  GP --> LAY
  GP --> REN
  REN -->|state colors| CANVAS[(Graph canvas)]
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
  J --> K[Replay commands with adaptive delay]
  K --> L[Render console + status done]
  H --> M[Keep last graph, status error]
```

### Replay state (future playback ready)

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Running: Run
  Running --> Replaying: commands received
  Running --> Error: throw / timeout
  Replaying --> Done: last command applied
  Done --> Running: Run again
  Error --> Running: Run again
  Done --> [*]
```
