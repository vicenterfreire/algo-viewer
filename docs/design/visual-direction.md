# Visual Direction — Cozy Dev Tool

The MVP should feel like a calm developer tool, not a textbook or a cockpit. The
goal is to make a first encounter with graph algorithms feel friendly while
still reading as a serious place to write code.

## Principles

1. **Two quiet panels, one focus.** Editor and graph share the screen; nothing
   else competes for attention.
2. **Cozy contrast.** Deep slate rather than black, soft borders rather than
   hard grid lines, warm accents rather than neon.
3. **Code is the hero.** Monospace type, comfortable line height, generous
   padding, syntax highlighting.
4. **State is color, not chrome.** Graph meaning lives in node/edge colors and a
   small legend—no axes, toolbars, or panels inside the canvas.
5. **Kind recovery.** Errors are plain sentences with a next action, not stack
   traces in the user's face.

## Palette

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#171a20` | Page background |
| `--panel` | `#1f232b` | Panels and cards |
| `--panel-2` | `#232833` | Editor gutter, console, inputs |
| `--border` | `#2d3441` | Soft separators |
| `--text` | `#e8ecf3` | Primary text |
| `--muted` | `#9aa4b5` | Secondary labels |
| `--accent` | `#5bd6c4` | Teal accent, visited, primary action |
| `--amber` | `#f2b263` | Active state, warm highlight |
| `--blue` | `#7ea7ff` | Queued state, focus rings |
| `--danger` | `#f08a8a` | Errors |

Node states:

- **default** — slate fill, muted border.
- **queued** — blue-tinted fill, blue border.
- **active** — warm amber fill, dark text.
- **visited** — teal fill, light text.

Edge states mirror the node palette at lower saturation. Directed edges add a
small arrowhead in the same color as the line; weighted edges show the weight
as a monospace label on a dark chip. Undirected edges keep the current plain
line.

## Typography

- UI: system sans stack (`Inter`, `Segoe UI`, system-ui).
- Code and IDs: `JetBrains Mono`, `Cascadia Code`, `Consolas`, monospace.
- Sizes: 13px UI, 13px code, 12px labels, 20–22px title.
- Weights: 500 for labels, 600 for headings and buttons.

## Layout

```mermaid
flowchart TB
  H[Header: mark, title, Run button, status]
  subgraph Main["Split workspace"]
    direction LR
    L["Editor panel<br/>tab, sample picker, code, API hint, console"]
    R["Graph panel<br/>legend, step count, Sketch toggle, canvas"]
  end
  H --> Main
```

- Header height ~64px, sticky. Implemented at 76px with the status pill and Run
  button grouped on the right.
- Panels are cards with 14px radius, 1px border, subtle shadow.
- Split ratio ~52/48 with a 16px gap; under 900px they stack (editor first).
- The editor column holds the code panel plus a fixed-height (~178px) console.
  The graph panel spans the full column height on desktop.
- Graph canvas keeps a minimum height of 360px on mobile.
- Empty canvas shows a short hint and a tiny illustration made of dots/edges.
- The editor header keeps the `algorithm.js` tab, then a small compact sample
  picker (BFS / Dijkstra), then the run shortcut hint. It uses the same muted
  mono treatment as the rest of the chrome.
- An expandable `graph API` strip sits at the bottom of the editor panel so the
  cheat sheet is available without leaving the page.
- A playback strip sits under the graph canvas: small ghost buttons for
  previous/play/next, a teal-accented scrubber, and a monospace `Step k / N`
  label. It is visually quieter than the canvas.
- Sketch mode adds a quiet toolbar between the graph header and canvas: a short
  mono hint, four small ghost buttons (`Undo`, `Redo`, `Clear`, `Insert into
  editor`), and a one-line confirmation after insertion. The insert action is
  the only teal-accented button; the canvas gets a crosshair cursor while
  sketching. No drawing toolbar overlays the graph itself.

## Motion

- State transitions: 160–220ms color/width ease.
- Replay pacing adapts to step count (roughly 60–240ms per step), targeting
  about 2–5 seconds for the sample.
- Playback uses the same pacing for autoplay; stepping and scrubbing apply
  immediately with no animation so the user stays in control.
- No bouncing or playful motion; the tool should feel steady.

## Copy

- Buttons: "Run", "Running…".
- Status: "Ready", "Running", "Done in 42ms · 37 steps", error sentence.
- Errors: "Line ~1: Cannot connect \"A\" to \"B\": node \"A\" does not exist
  yet." rather than "Uncaught Error". Timeouts read "Stopped after 3s. The
  snippet may contain a loop that never ends."
- Empty graph: "Run the sample to watch a graph grow." In sketch mode: "Sketch a
  graph" with "Click empty canvas to add a node. Drag from one node to another
  to connect them."
- Sketch toolbar: "click to add · drag node to node"; after insertion: "Added
  below your code. Review ids before running."
- Empty console: "console.log output shows up here."
- Playback: "Step 12 / 58"; console count "3 / 9 lines" while paused mid-run;
  "No console output at this step." when the cursor is before the first log.
- Samples: "Breadth-first search" and "Dijkstra shortest path" in the picker.
- Edge options: `directed: true` and `weight` in the API hint; the weight label
  is the cost when no custom label is provided.
