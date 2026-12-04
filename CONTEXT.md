# CONTEXT — Task Registry and Handoff

Read `AGENTS.md` first. Update this file whenever task status changes. Never
leave a task `in-progress` without a concrete next step.

| Task | Title | Status |
|---|---|---|
| TASK-001 | Governance bootstrap | done |
| TASK-002 | App scaffold | done |
| TASK-003 | Editor panel | done |
| TASK-004 | Sandbox runtime | done |
| TASK-005 | Graph visualization | done |
| TASK-006 | Run orchestration and polish | done |
| TASK-007 | Step-by-step playback | done |
| TASK-008 | Directed and weighted graphs | done |
| TASK-009 | Visual graph editing | done |

---

### TASK-001: Governance bootstrap

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: Empty repository with only `RECIPE.md`; architecture approved by the
  user in chat.
- Problem solved: Gives the project an explicit ruleset, decision record, task
  board, code map, and quality gate before code exists.
- Architecture design: ADR-0001 through ADR-0007; see
  `docs/features/live-graph-sandbox.md` architecture diagram.
- Acceptance criteria: `AGENTS.md`, `CONTEXT.md`, `CODE_INDEX.md`, `ROADMAP.md`,
  seven ADRs, feature doc, design doc, hook doc, and pre-commit hook exist; git
  repo initialized on branch `feature/mvp-graph-sandbox`.
- Next steps: Start TASK-002.
- Notes: `main` was created locally from this branch's tip after the MVP closed
  (no remote/PR yet). The initial commit history is identical on both branches.

---

### TASK-002: App scaffold

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: Governance docs exist; no package manifest or source tree yet.
- Problem solved: Establishes the Vite + React + TypeScript build and the
  two-panel shell so later tasks plug into stable entry points.
- Architecture design: ADR-0001. App shell renders header + editor slot +
  graph slot; runtime/visualization folders stay React-free.
- Acceptance criteria: `npm install`, `npm run dev`, `npm run build` work;
  header and two empty panels visible; styles use the design tokens from
  `docs/design/visual-direction.md`; `CODE_INDEX.md` lists new files.
- Next steps: Start TASK-003.
- Notes: Evidence: `npm run typecheck` and `npm run build` pass; shell renders
  the approved two-panel layout. Installed the full approved dependency set
  (React, Cytoscape, CodeMirror, Vitest) in this task so later tasks only add
  code.

---

### TASK-003: Editor panel

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: App shell exists (after TASK-002); sample BFS string not yet
  authored.
- Problem solved: Gives users a real code-editing surface with highlighting,
  line numbers, undo/redo, and a Run shortcut.
- Architecture design: ADR-0006. `CodeEditorPanel` wraps CodeMirror 6 and emits
  code strings upward; `src/samples/breadthFirstSearch.ts` holds the sample.
- Acceptance criteria: sample is preloaded and editable; changes propagate to
  App state; `Ctrl/Cmd + Enter` calls the run handler; theme matches the app
  palette; editor cleans up on unmount.
- Next steps: Start TASK-004.
- Notes: Evidence: sample preloads, edits flow to App state, `Mod-Enter` calls
  the run handler. The handler is a stub until TASK-006 wires the runner. Build
  warns about the CodeMirror chunk size (>500 kB); acceptable for now, revisit
  with code splitting if startup becomes a concern.

---

### TASK-004: Sandbox runtime

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: App shell + editor exist; graph API contract fixed by ADR-0004.
- Problem solved: Executes untrusted snippets off the main thread and records
  ordered, validated graph commands plus console output.
- Architecture design: ADR-0003 and ADR-0004. Pure reducer in
  `src/runtime/graphModel.ts`; recorder in `src/runtime/graphRecorder.ts`;
  worker entry `src/runtime/sandboxWorker.ts`; main-side `src/runtime/runner.ts`.
- Acceptance criteria: reducer and recorder unit tests pass, covering add,
  remove, clear, normalization, duplicate/missing-node errors, and command
  order; worker returns `{ commands, logs, error? }`; timeout terminates the
  worker at ~3s; async return is rejected with a friendly message.
- Next steps: Start TASK-005.
- Notes: Evidence: 32 unit tests pass across the reducer, recorder, and snippet
  executor; `tsc --noEmit` and `vite build` pass. Timeout/cancellation live in
  `runner.ts` and are covered manually in TASK-006 because Node tests do not
  provide a Web Worker. Async snippets are rejected by design.

---

### TASK-005: Graph visualization

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: Command log format exists; right panel is an empty card.
- Problem solved: Turns ordered commands into a readable, animated graph with
  stable positions and warm state colors.
- Architecture design: ADR-0002. `src/visualization/layout.ts` computes radial
  positions for all touched nodes and viewport math; `GraphRenderer` wraps
  Cytoscape; `GraphViewPanel` replays commands with timers and cancellation.
- Acceptance criteria: layout/viewport unit tests pass; apply sequence matches
  reducer state; state styles for nodes and edges match the design doc; replay
  cancels cleanly on a new run/unmount; empty state shows a hint.
- Next steps: Start TASK-006.
- Notes: Evidence: 45 unit tests pass (9 layout, 4 replay pace added);
  typecheck and build pass. The panel replays commands with cancellation and
  handles resize. App passes `run={null}` until TASK-006 wires the payload.
  Cytoscape pushes the JS bundle past 1 MB; acceptable for a local dev tool,
  revisit with lazy loading if needed.

---

### TASK-006: Run orchestration and polish

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: Editor, runtime, and graph panel exist independently.
- Problem solved: Connects the full loop and makes success/failure legible:
  Run button, shortcut, status, console, errors, responsive layout.
- Architecture design: ADR-0005. App owns run state and passes a run result to
  `GraphViewPanel`; status/console are derived from the result.
- Acceptance criteria: all acceptance criteria in the feature doc sections 6.1
  through 6.12 pass; `npm run verify` and `npm run build` succeed; docs/index
  updated; manual smoke of sample BFS, error, and timeout.
- Next steps: MVP is complete. TASK-007 (step playback) needs a new ADR and user
  approval before implementation.
- Notes: Evidence: `npm run verify` (49 tests), `npm run build`, and a headless
  Edge smoke pass (desktop 1440x900, mobile 390x844). Verified: sample BFS shows
  "Done · 58 steps" with 9 console lines; error case shows `Line ~1: Cannot
  connect "A" to "B": node "A" does not exist yet.` and preserves the previous
  graph; timeout case shows "Stopped after 3s…"; zero browser console errors;
  mobile reports 0px horizontal overflow and editor stacked above graph.
  Acceptance evidence recorded in the feature doc. This closes the MVP.

---

### TASK-007: Step-by-step playback

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: Command log already ordered and console lines indexed by command.
- Problem solved: Lets learners pause, scrub, and inspect the algorithm instead
  of only watching it once.
- Architecture design: ADR-0008 (approved 2026-12-03). App owns
  `PlaybackState`; `GraphViewPanel` renders the command prefix for the cursor;
  `PlaybackControls` drives seek/play; console filters by step; pure helpers in
  `src/visualization/player.ts`.
- Acceptance criteria: play/pause, previous/next, scrubber; console filters to
  the cursor; graph state matches the command prefix at every step.
- Next steps: Start TASK-008 only after the user approves an API/ADR.
- Notes: Evidence: `npm run verify` (55 tests), `npm run build`, and headless
  Edge smoke. Verified pause holds the cursor, next/prev move one step, scrubber
  Home/End reach 0/58, console reads "0 / 9 lines" at 0 and 9 lines at 58,
  `←`/`→`/`Space` work outside the editor, re-run resets and autoplays, and the
  browser console is clean.

---

### TASK-008: Directed and weighted graphs

- Feature: `docs/features/live-graph-sandbox.md`
- Status: done
- Context: MVP graph was undirected/unweighted by ADR-0004.
- Problem solved: Supports shortest-path and traversal algorithms that need
  direction and weights.
- Architecture design: ADR-0009 (approved 2026-12-03). Per-edge
  `{ directed, weight }` options; exact `A--B` / `A->B` identities; directed
  resolution first for removal and state changes; Cytoscape arrows; Dijkstra
  sample with an editor-header sample picker.
- Acceptance criteria: `graph.addEdge(from, to, { directed, weight })`; visual
  arrows/weights; directed and undirected edges can coexist; sample picker
  resets run state; tests and docs updated.
- Next steps: Start TASK-009 only after the user approves an interaction design.
- Notes: Evidence: `npm run verify` (68 tests), `npm run build`, and headless
  Edge smoke. Verified BFS still runs, the Dijkstra sample draws directed
  weighted arrows, the picker resets the graph and status, playback follows the
  new log, and the browser console is clean.

---

### TASK-009: Visual graph editing

- Feature: `docs/features/live-graph-sandbox.md` (phase 2)
- Status: done
- Context: MVP is code-driven only (ADR-0005); the user approved the
  sketch-to-code design in chat on 2026-12-03.
- Problem solved: Users can sketch graph structure on the canvas, then insert
  editable graph API calls into the editor before running.
- Architecture design: ADR-0010 (approved 2026-12-03) keeps code as the single
  source of truth. Sketch mode collects pure local edits; inserting code emits
  `graph.addNode` / `graph.addEdge` calls. No bidirectional sync; runtime and
  playback are unchanged.
- Acceptance criteria: Sketch mode adds nodes on empty-canvas clicks and edges
  by dragging node to node; undo/redo works within the sketch; `Insert into
  editor` emits valid, ordered calls; code remains editable and authoritative;
  tests, docs, build, and headless smoke pass.
- Next steps: None queued. Pick the next post-MVP item from `ROADMAP.md` and get
  user approval before implementation.
- Notes: Evidence: `npm run verify` (83 tests across 9 files), `npm run build`,
  and headless Edge smoke on `feature/visual-graph-editing`. Verified sketch
  click/drag created two nodes and one edge, undo/redo/clear behaved, inserted
  code was `addNode(A)`, `addNode(B)`, `addEdge(A, B)`, the generated snippet ran
  as 3 steps, playback controls returned after leaving sketch mode, desktop and
  390×844 mobile had 0px overflow, and the browser console was clean. Version
  0.5.0.
