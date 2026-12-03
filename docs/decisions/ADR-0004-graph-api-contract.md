# ADR-0004: Code ↔ Graph Contract — Imperative Commands and a Command Log

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** User selected option A for the visualization contract.

## Context

The user writes algorithms, not graph data alone. The system needs to know both
the resulting graph and the order in which the algorithm changed it. The MVP
shows a run-and-watch animation; step-by-step playback is planned next, so the
contract must preserve ordered events and their context.

## Decision

Expose a small imperative **`graph` API** to user code. Every call validates
input, mutates a pure reducer state, and appends an immutable command:

```ts
type GraphCommand =
  | { kind: "addNode"; id: string; label?: string }
  | { kind: "addEdge"; source: string; target: string; label?: string }
  | { kind: "removeNode"; id: string }
  | { kind: "removeEdge"; source: string; target: string }
  | { kind: "setNodeState"; id: string; state: NodeState }
  | { kind: "setEdgeState"; source: string; target: string; state: EdgeState }
  | { kind: "clear" };
```

Rules for the MVP:

- Graph is **undirected** and **unweighted**.
- Edges are unique and normalized: `addEdge("A","B")` and `addEdge("B","A")`
  refer to the same edge.
- Node states: `default | active | visited | queued`.
- Edge states: `default | active | visited`.
- Invalid calls throw short, user-facing errors and stop the run.
- Console lines are recorded with the index of the command they follow, so a
  future player can synchronize console output with graph steps.
- The full command list, not snapshots, is transferred. The UI derives any
  state by replaying commands through the shared pure reducer.

## Consequences

- One command log powers the MVP animation and future playback (forward,
  backward, jump).
- Pure reducer is shared by the worker (validation state) and UI (replay), so
  behavior cannot drift.
- Undirected/unweighted is a deliberate MVP limit; directed/weighted graphs
  need a new ADR and an API extension.
- Commands are cheap to store and serialize; snapshots would grow quickly.

## Alternatives Considered

- **User edits an adjacency list; UI renders it**: simple, but loses algorithm
  steps and state transitions.
- **Automatic tracing of arbitrary JS data structures**: magical UX, but
  unreliable and complex to build.
- **Snapshot per step**: easy random access, but larger payloads and duplicated
  state.

## Diagram (Mermaid)

```mermaid
flowchart TD
  U[User code] -->|graph.addNode / addEdge / setState| API[GraphRecorder API]
  API -->|validate| V{Valid?}
  V -->|no| E[Throw friendly error -> run stops]
  V -->|yes| RED[Pure reducer]
  RED --> ST[Graph state]
  API --> LOG[Ordered command log]
  LOG --> PLAY[UI replay / future playback]
  ST --> PLAY
  LOG --> CONSOLE[Console lines indexed by step]
```
