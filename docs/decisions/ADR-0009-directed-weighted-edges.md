# ADR-0009: Directed and Weighted Edges

- **Status:** Accepted
- **Date:** 2026-12-03
- **Approval:** User approved per-edge options and a Dijkstra sample with a
  sample picker on 2026-12-03.

## Context

The MVP graph model is undirected and unweighted (ADR-0004). That covers BFS and
DFS, but not shortest-path algorithms such as Dijkstra, which need direction and
a cost on each edge. Playback (ADR-0008) already renders from an ordered command
log, so the extension should stay inside the existing contract rather than
introduce a second data path.

## Decision

1. Extend `graph.addEdge(from, to, options)` with optional `directed` and
   `weight`:
   ```js
   graph.addEdge("A", "B", { directed: true, weight: 4, label: "4" });
   ```
   - `directed` defaults to `false`; `weight` defaults to `undefined`.
   - Existing snippets behave exactly as before.
   - `weight` must be a finite number; otherwise the recorder throws a short,
     user-facing error.
   - When no `label` is given but a `weight` is, the weight is used as the edge
     label so the cost is visible on the canvas.
2. Edge identity:
   - undirected: normalized `A--B` (same as `B--A`), as before;
   - directed: ordered `A->B`, distinct from `B->A` and from `A--B`.
   Both kinds can coexist in one graph.
3. `removeEdge(from, to)` and `setEdgeState(from, to, state)` resolve an exact
   directed edge first, then the undirected edge. No new methods are added.
4. Cytoscape draws arrowheads for directed edges and shows the weight label.
   State colors and playback behavior are unchanged.
5. A Dijkstra sample is added next to BFS, with a small sample picker in the
   editor header. Selecting a sample resets the run so the editor and canvas
   stay in sync.
6. The command log remains the source of truth: `addEdge` commands carry the
   new flags, and the pure reducer applies them for both the worker and replay.

## Consequences

- `GraphEdge` and the `addEdge` command gain optional fields; all existing calls
  remain valid, so no user snippet needs migrating.
- Tests cover identity, duplicate rules, weight validation, and replay of the
  new fields.
- Two edge records can now describe the same pair of nodes; the legend and
  visual language must make direction obvious.
- The sample picker owns only sample selection. Once the user edits code, no
  hidden synchronization occurs — the next Run uses the visible code.

## Alternatives Considered

- **Separate `addDirectedEdge` / `setEdgeWeight` methods**: explicit, but adds
  more API surface and more docs for the same capability.
- **Graph-level `setDirectional` / `setWeighted` mode**: fewer arguments per
  call, but stateful and awkward when a run mixes edge kinds.
- **Replace BFS with Dijkstra**: fewer UI elements, but removes the gentler
  starting point for beginners.
- **Arrows only, no weights**: simpler, but would not cover shortest paths.

## Diagram (Mermaid)

```mermaid
flowchart LR
  U[User code] --> API["graph.addEdge(from, to,<br/>{ directed, weight, label })"]
  API --> V{valid options?}
  V -->|no| E[Friendly error, run stops]
  V -->|yes| ID["Edge identity:<br/>A--B or A->B"]
  ID --> CMD[Command log]
  CMD --> RED[Pure reducer]
  CMD --> CY[Cytoscape: arrows + labels]
  RED --> S[Graph state]
  S --> CY
  CY --> P[Playback cursor]
  PICK[Sample picker<br/>BFS / Dijkstra] --> CODE[Editor code]
  CODE --> U
```
