# Algo Viewer

Write JavaScript graph algorithms on the left. Watch the graph come alive on the right.

Algo Viewer is a small playground for learning data structures and algorithms. The MVP
focuses on node-edge graphs: your code builds the graph and mutates its visual state
through a tiny `graph` API, and the UI replays what happened, step by step.

> Status: MVP plus playback and directed/weighted edges. `main` holds the merged
> history; see `CONTEXT.md` and `ROADMAP.md` for what comes next.

## Quick start

```bash
npm install
npm run dev
```

Open the printed local URL, press **Run** (or `Ctrl/Cmd + Enter`), and watch the sample
run. Pick **Breadth-first search** or **Dijkstra shortest path** in the editor
header. Use the playback bar under the graph to pause, step forward/backward, or
scrub; `←`/`→` and `Space` work when focus is not in the editor. Console output
follows the selected step.

## The `graph` API

Inside the editor you can call:

```js
graph.addNode(id, { label });
graph.addEdge(from, to, { label, directed, weight });
graph.removeNode(id);
graph.removeEdge(from, to);
graph.setNodeState(id, "default" | "active" | "visited" | "queued");
graph.setEdgeState(from, to, "default" | "active" | "visited");
graph.clear();

console.log("anything");
```

Edges are undirected and unweighted by default. Add `{ directed: true }` for an
arrow and `{ weight: 4 }` for an edge cost; the weight becomes the label when
you do not pass one:

```js
graph.addEdge("A", "B", { directed: true, weight: 4 });
```

Edge identity is exact: undirected `A--B` normalizes direction, while directed
`A->B` is distinct from `B->A` and can coexist with the undirected edge.
`removeEdge(from, to)` and `setEdgeState(from, to, state)` act on the exact
directed edge first, then the undirected edge.

Your code runs in a Web Worker with a time limit, so an accidental infinite loop
does not freeze the page.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | TypeScript only |
| `npm test` | Run unit tests once |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run verify` | Type-check + tests (used by the pre-commit hook) |

## Documentation map

| Doc | What it covers |
|---|---|
| `AGENTS.md` | Working rules for agents and contributors |
| `CONTEXT.md` | Task registry and handoff notes |
| `CODE_INDEX.md` | Module map |
| `ROADMAP.md` | Ideas beyond the MVP |
| `docs/features/live-graph-sandbox.md` | The MVP feature |
| `docs/decisions/` | Architecture decision records |
| `docs/design/visual-direction.md` | Cozy dev-tool visual language |
| `docs/integrations/git-hooks.md` | Pre-commit hook setup |

## License

Private project. All rights reserved.
