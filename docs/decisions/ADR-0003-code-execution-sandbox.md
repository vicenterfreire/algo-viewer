# ADR-0003: Code Execution — Web Worker Sandbox with Timeout

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** User selected option A for the JS execution model.

## Context

Users type arbitrary JavaScript and press Run. That code may contain infinite
loops, throw errors, or run long enough to freeze the page. The UI must stay
responsive, report errors kindly, and keep a record of everything the code did
so step-by-step playback can be added later.

## Decision

Run user code in a **dedicated Web Worker**:

1. The main thread creates a module worker per run.
2. The worker executes the snippet with `new Function("graph", "console", code)`.
3. The worker records every graph mutation and console line.
4. On completion (or error) the worker posts a single `done` message with the
   command log, console log, and optional error.
5. The main thread enforces a **3 second timeout** and terminates the worker on
   expiry.
6. Async snippets are rejected for now with a clear message.

`new Function` is acceptable here because the code runs only in the worker and
the app is a local developer tool without auth, secrets, or user accounts. The
worker boundary protects the UI thread; it is not a security sandbox against
malicious code. This limitation is documented in the feature doc.

## Consequences

- Infinite loops cannot freeze the UI; they surface as a timeout error.
- The recorded command log is the foundation for future playback and undo.
- A worker is created per run; startup cost is negligible for this scale.
- Worker code cannot touch the DOM, which is a helpful constraint.
- True security sandboxing (if the app ever hosts untrusted public snippets)
  requires a different design and a new ADR.

## Alternatives Considered

- **Main-thread `new Function`**: simplest, but a single bad loop hangs the tab.
- **Sandboxed iframe**: stronger isolation, heavier messaging and lifecycle.
- **Custom JS interpreter/stepper**: enables line-by-line stepping but is far
  too complex for the MVP.
- **Server-side execution**: adds a backend, latency, and cost for a local
  learning tool.

## Diagram (Mermaid)

```mermaid
sequenceDiagram
  participant UI as React UI (main thread)
  participant W as Web Worker
  participant G as GraphRecorder
  UI->>W: { type: "run", code }
  W->>G: graph.addNode(...), setNodeState(...)
  G-->>W: validated commands appended
  W-->>UI: { type: "done", commands, logs, error? }
  Note over UI,W: timeout 3s -> terminate() + friendly error
  UI->>UI: replay commands on graph canvas
```
