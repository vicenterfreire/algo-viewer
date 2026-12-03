# Roadmap

The MVP is a code-to-graph sandbox. Everything below is intentionally out of
scope until the MVP is done and approved.

## Now (shipped)

- Split view: code editor (left) + graph canvas (right).
- Worker-sandboxed JavaScript with a small `graph` API.
- Run button (`Ctrl/Cmd + Enter`) with a replay animation.
- Sample BFS algorithm preloaded.
- Console output from user code.
- Friendly errors, including infinite-loop timeout.
- **Step playback**: play/pause, previous/next, scrubber, and a step counter.
  Console lines follow the cursor; `←`/`→` and `Space` work outside the editor.
- **Directed and weighted edges**: `{ directed: true, weight }`, arrowheads,
  weight labels, and a sample picker with BFS and Dijkstra.

## Next

- **Algorithm library**: DFS, topological sort, union-find, and more samples.
- **Editor intelligence**: autocomplete and hover docs for the `graph` API.
- **Shareable snippets**: encode code + graph in the URL.
- **Local persistence**: remember the last snippet per browser.

## Later

- More visualizers: trees, arrays, linked lists.
- Explain-as-you-step annotations authored in code comments.
- Export a run as an animated GIF or a sequence of snapshots.
- Optional MCP server for agents to validate snippets against the runtime.
