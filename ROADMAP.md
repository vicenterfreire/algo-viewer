# Roadmap

The MVP is a code-to-graph sandbox. Everything below is intentionally out of
scope until the MVP is done and approved.

## Now (MVP)

- Split view: code editor (left) + graph canvas (right).
- Worker-sandboxed JavaScript with a small `graph` API.
- Run button (`Ctrl/Cmd + Enter`) with a replay animation.
- Sample BFS algorithm preloaded.
- Console output from user code.
- Friendly errors, including infinite-loop timeout.

## Next

- **Step playback**: scrub forward/backward through the recorded command log,
  pause, and jump to a step. Console lines are already indexed by step.
- **Directed and weighted graphs**: arrows, weights, and matching state colors.
- **Algorithm library**: BFS, DFS, Dijkstra, topological sort, union-find.
- **Editor intelligence**: autocomplete and hover docs for the `graph` API.
- **Shareable snippets**: encode code + graph in the URL.
- **Local persistence**: remember the last snippet per browser.

## Later

- More visualizers: trees, arrays, linked lists.
- Explain-as-you-step annotations authored in code comments.
- Export a run as an animated GIF or a sequence of snapshots.
- Optional MCP server for agents to validate snippets against the runtime.
