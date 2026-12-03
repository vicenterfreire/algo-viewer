# ADR-0001: Frontend Stack — Vite + React + TypeScript

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** User selected option A for project foundation.

## Context

Algo Viewer is a greenfield single-page app with two clear surfaces: an editor
panel and a graph visualization panel. The MVP needs fast iteration, strong
types around a small runtime protocol, and a component model that keeps UI
concerns out of the graph engine. There is no backend, auth, or persistence in
scope.

## Decision

Use **Vite 6+**, **React 19**, and **TypeScript 5+**.

- Vite provides a fast dev server and static production build with no server
  runtime.
- React splits the app into editor, toolbar, status, console, and graph panels.
- TypeScript models the worker protocol and graph commands with discriminated
  unions.
- Non-React runtime and visualization modules stay framework-agnostic so they
  can be reused by a future step debugger.
- CodeMirror, Cytoscape.js, and Vitest are chosen in their own ADRs.

## Consequences

- Static hosting is enough; no backend to secure in the MVP.
- Two dependency trees (React UI + graph engine) must be kept current.
- TypeScript becomes a quality gate (`tsc --noEmit`) in `npm run verify`.
- Bundle size is modest; Cytoscape and CodeMirror dominate it, which is
  acceptable for a developer tool.

## Alternatives Considered

- **Vite + vanilla TypeScript**: fewer deps, but more manual DOM/state wiring
  and a risk of ad-hoc UI code as panels grow.
- **Next.js**: server rendering and routing are unused for a single-page
  client-only tool; adds concepts and build weight.
- **Svelte/Vue**: viable, but React has the broadest ecosystem fit and the user
  approved React.

## Diagram (Mermaid)

```mermaid
flowchart LR
  subgraph Build
    V[Vite] --> T[TypeScript]
    T --> B[Static bundle]
  end
  subgraph Runtime
    R[React UI] --> E[Editor panel]
    R --> G[Graph panel]
    R --> TBar[Toolbar + status + console]
    R -->|commands| VIZ[Visualization adapter]
    R -->|code| RT[Sandbox runtime]
  end
  B --> R
```
