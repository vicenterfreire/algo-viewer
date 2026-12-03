# ADR-0002: Graph Rendering — Cytoscape.js

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** User delegated the choice between Cytoscape.js and React Flow,
  asking which fits the approved React stack best.

## Context

The right panel must render a node-edge graph that updates as algorithm code
runs. Nodes and edges change visual state (`default`, `queued`, `active`,
`visited`) and may be added or removed between runs. The MVP is read-only:
graph structure comes from user code, not from dragging nodes.

## Decision

Use **Cytoscape.js** as the graph renderer, wrapped by a small adapter in
`src/visualization/`.

Reasons it fits the React stack better than React Flow for this product:

1. Cytoscape is graph-theory first: nodes/edges, selectors, state-driven styles,
   and algorithm-friendly semantics map directly to DS&A teaching.
2. The code-driven model is a natural fit: user code produces commands, the
   adapter applies them to a Cytoscape instance.
3. Cytoscape's data-driven style selectors (`node[state = "visited"]`) keep
   visual rules declarative and out of React.
4. React Flow is excellent for interactive flow editors, but visual editing is
   explicitly out of MVP scope.

For layout, the MVP uses a **deterministic radial layout** computed in
`src/visualization/layout.ts`: nodes are placed on a circle in insertion order.
This is predictable, testable, and avoids layout jitter while replaying
commands. A future ADR can introduce force-directed layouts once playback is
stable.

## Consequences

- Cytoscape is a canvas renderer, so DOM-based testing is limited. Layout math
  and command application are tested separately; visual smoke tests are manual.
- Styles live in the adapter, not in components. React only owns mount/unmount
  and replay timing.
- The adapter interface (`reset`, `apply`, `setViewport`, `destroy`) is small
  enough to swap in another renderer later if needed.

## Alternatives Considered

- **React Flow**: best-in-class React ergonomics, but aimed at editable flow
  diagrams; more work to model algorithm state transitions and less natural for
  graph theory.
- **vis-network**: quick to render, but styling and lifecycle control are less
  ergonomic for replay.
- **D3/custom canvas**: maximum control, highest MVP cost, premature for a
  two-panel sandbox.

## Diagram (Mermaid)

```mermaid
flowchart LR
  C[GraphCommand[]] --> S[Renderable graph state]
  S --> A[GraphRenderer adapter]
  A --> CY[Cytoscape instance]
  L[Radial layout positions] --> A
  CY --> P[Right panel canvas]
  CY -. style selectors .-> ST[node/edge state colors]
```
