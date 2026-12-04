# ADR-0010: Sketch-to-Code Graph Editing

- **Status:** Accepted
- **Date:** 2026-12-03
- **Approval:** User selected "Sketch-to-code (Recommended)" for TASK-009 on
  2026-12-03.

## Context

The graph is currently built only by `graph` API calls inside the editor
(ADR-0004, ADR-0009). That keeps code authoritative and preserves the ordered
command log used by playback (ADR-0008), but it asks users to type structure
before they can see it. A visual way to sketch a graph would lower that barrier
and help users prepare an input graph before writing the algorithm.

A directly editable canvas would require a second source of graph truth,
continuous code rewriting, and careful drift prevention. That is a much larger
change than the post-MVP task warrants. The user approved the narrower
sketch-to-code option: sketch locally, then insert editable calls into the
editor.

## Decision

1. `GraphViewPanel` gains a **Sketch** toggle. Sketch mode shows a separate,
   local sketch graph; it never mutates the current run or its playback cursor.
2. In sketch mode:
   - clicking empty canvas adds a node at that point with the next sequential
     id (`A`, `B`, …);
   - dragging from one node to another adds an edge; self-edges and duplicate
     undirected pairs are ignored;
   - `Undo` and `Redo` operate on sketch history; `Clear` empties the sketch.
3. Sketch edges are undirected and unweighted in this first cut. Direction and
   weight remain authored in code through the ADR-0009 options; generated calls
   can be edited after insertion. This keeps the sketch tool small and avoids a
   second options UI that could drift from the API.
4. `Insert into editor` appends the generated calls to the end of the CodeMirror
   document in this order: every `graph.addNode(id)` first, then every
   `graph.addEdge(source, target)`. The generated text is plain, editable
   JavaScript; no hidden state, markers, or live binding are kept.
5. The editor receives the text through an imperative CodeMirror transaction so
   normal undo history and the App-owned code string stay intact. Existing code
   is not rewritten or deduplicated: if a snippet already declares the same
   ids, the user edits the inserted calls before running. This is explicit in
   the UI hint and docs.
6. Sketch state, history, and code generation live in a pure,
   React-free module under `src/visualization/`. `GraphRenderer` only reports
   canvas gestures and draws whatever elements it is given. React owns the mode
   flag and the toolbar.
7. The sandbox, command log, reducer, console indexing, and playback are
   unchanged. Leaving sketch mode restores the current run at its existing
   cursor. No new dependency is added.

## Consequences

- Code stays the single source of truth for runs. A sketch is only a generator
  of candidate code, so there is no canvas/code drift to reconcile.
- Users can insert a sketch into a blank or partially written snippet, then
  edit ids or add `{ directed, weight }` options before running.
- Appending to an existing sample can produce duplicate node ids; the inserted
  block is intentionally visible and editable rather than silently merged.
- Undo/redo history is scoped to the sketch. CodeMirror keeps its own undo
  history for the editor.
- A future task can add directed/weighted sketch options without changing the
  runtime contract; it only extends the generator and toolbar.

## Alternatives Considered

- **Bidirectional canvas ↔ code binding**: most direct manipulation, but needs
  a code parser, conflict resolution, and a second graph state. Too large and
  risks drift.
- **Directly mutate the last run's graph**: quick to demo, but bypasses the
  command log and would make playback inconsistent with the picture.
- **Generate a separate graph JSON input**: keeps structure explicit, but adds
  a second input format and a loader in the worker. It would no longer teach
  the `graph` API.
- **Add Cytoscape edgehandles**: would provide drag affordances out of the box,
  but adds a dependency and a new ADR. Native tap events are enough for two
  gesture types.
- **Include direction and weight controls now**: more complete, but expands the
  toolbar and duplicates ADR-0009 options. Deferred until the basic flow is
  proven.

## Diagram (Mermaid)

```mermaid
flowchart LR
  SK[Sketch mode] --> CLICK[Click empty canvas]
  SK --> DRAG[Drag node to node]
  CLICK --> NODE[Add node + history]
  DRAG --> EDGE[Add undirected edge + history]
  NODE --> GEN[Pure code generator]
  EDGE --> GEN
  GEN --> INS[Insert into editor]
  INS --> CODE[Editable JavaScript]
  CODE --> RUN[Worker + command log]
  RUN --> PLAY[Unchanged playback]
  SK -. no direct mutation .-> PLAY
```
