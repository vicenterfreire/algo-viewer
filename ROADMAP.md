# Roadmap

The app is a code-to-graph sandbox. Code remains the source of truth; everything
below builds on that contract.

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
- **Sketch-to-code editing**: draw nodes and edges on the canvas, undo/redo, and
  insert editable `graph.addNode` / `graph.addEdge` calls. No live code sync.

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
