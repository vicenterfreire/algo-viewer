# CODE_INDEX — Module Map

Consult this before searching. Update on every file add, move, or rename.

| Module | Path | Purpose | Key symbols |
|---|---|---|---|
| Git hook | hooks/pre-commit | Runs `npm run verify` before commits | _(shell)_ |
| Governance | AGENTS.md | Project rules and boundaries | — |
| Task board | CONTEXT.md | Task registry and handoff | — |
| Roadmap | ROADMAP.md | Post-MVP ideas | — |
| Entry | src/main.tsx | Mounts React into `#root` | `createRoot` |
| App shell | src/App.tsx | Run orchestration, playback state/timer/shortcuts, status, console/error wiring, editor insertion callback | `App`, `RunState` |
| Editor panel | src/components/CodeEditorPanel.tsx | CodeMirror wrapper, sample picker, run shortcut, append-block handle, slot for API reference | `CodeEditorPanel`, `CodeEditorHandle` |
| Console panel | src/components/ConsolePanel.tsx | Cursor-filtered run logs + friendly error banner | `ConsolePanel` |
| API reference | src/components/ApiReference.tsx | Collapsible `graph` API cheat sheet | `ApiReference` |
| Playback controls | src/components/PlaybackControls.tsx | Play/pause, prev/next, scrubber, step label | `PlaybackControls` |
| Sample | src/samples/breadthFirstSearch.ts | Preloaded BFS snippet | `breadthFirstSearchSample` |
| Sample | src/samples/dijkstra.ts | Preloaded directed/weighted Dijkstra snippet | `dijkstraSample` |
| Samples | src/samples/index.ts | Sample registry, ids, default, lookup | `samples`, `defaultSample`, `findSample`, `SampleId` |
| Editor theme | src/theme/editor.ts | One Dark overrides for app palette | `algoEditorTheme` |
| Protocol | src/runtime/protocol.ts | Worker request/response + console/error types | `SandboxRequest`, `SandboxResponse`, `ConsoleEntry`, `RuntimeError` |
| Graph model | src/runtime/graphModel.ts | Pure graph state, commands, reducer, directed/weighted edge identity | `GraphCommand`, `applyCommand`, `deriveGraphState`, `edgeKey`, `findEdge`, `resolveEdgeLabel` |
| Recorder | src/runtime/graphRecorder.ts | Validates and records `graph` API calls | `createGraphRecorder`, `GraphApi` |
| Snippet executor | src/runtime/executeSnippet.ts | Runs a snippet, captures console + errors | `executeSnippet`, `formatLogValue` |
| Worker entry | src/runtime/sandboxWorker.ts | Dedicated worker message loop | `workerScope.onmessage` |
| Runner | src/runtime/runner.ts | Main-thread worker lifecycle, timeout, cancellation | `runInSandbox`, `SandboxResult` |
| Test config | vitest.config.ts | Node-environment unit tests | `defineConfig` |
| Tests | tests/graphModel.test.ts | Reducer, edge identity, directed/weighted behavior | 22 cases |
| Tests | tests/graphRecorder.test.ts | Validation + command order + edge options | 15 cases |
| Tests | tests/executeSnippet.test.ts | Execution, console, errors, async, edge options | 8 cases |
| Layout | src/visualization/layout.ts | Radial node positions + viewport fitting | `collectNodeIds`, `computeRadialLayout`, `computeViewport` |
| Replay pace | src/visualization/replay.ts | Adaptive per-step delay | `stepDelayMs` |
| Graph renderer | src/visualization/graphRenderer.ts | Cytoscape adapter, arrowheads, weight labels, sketch gestures, styles | `GraphRenderer`, `SketchInteractionHandlers` |
| Graph panel | src/components/GraphViewPanel.tsx | Canvas mount, cursor-driven command prefix, sketch mode/toolbar, legend, empty state | `GraphViewPanel`, `GraphRun` |
| Sketch model | src/visualization/sketch.ts | Pure sketch document, history reducer, positions, and code generator | `createSketchState`, `sketchReducer`, `toSketchPositions`, `toSketchCommands`, `generateSketchCode` |
| Player | src/visualization/player.ts | Playback cursor math + console filtering | `PlaybackState`, `clampStep`, `stepBack`, `stepForward`, `visibleConsoleLogs`, `formatStepLabel` |
| Tests | tests/layout.test.ts | Layout + viewport math | 9 cases |
| Tests | tests/replay.test.ts | Replay pacing | 4 cases |
| Tests | tests/player.test.ts | Cursor, console filtering, labels | 6 cases |
| Tests | tests/sketch.test.ts | Sketch reducer, history, positions, generated calls | 11 cases |
| Formatting | src/utils/format.ts | Human-friendly durations | `formatDuration` |
| Text helper | src/utils/text.ts | Append generated blocks with one blank-line gap | `appendTextBlock` |
| Tests | tests/format.test.ts | Duration formatting | 4 cases |
| Tests | tests/text.test.ts | Block append spacing | 4 cases |
| Styles | src/styles/global.css | Design tokens, layout, responsive rules | CSS variables, `.workspace`, `.panel` |
| Favicon | public/favicon.svg | App icon (graph motif) | — |
| Build config | vite.config.ts | Vite + React plugin | `defineConfig` |
| TS config | tsconfig.json | Strict TypeScript, bundler resolution | — |
| Document | index.html | HTML entry, icon link | `#root` |
| Manifest | package.json | Scripts and approved dependencies | `dev`, `build`, `verify` |

## Planned modules (added as tasks land)

| Task | Planned modules |
|---|---|
| — | None queued; see `ROADMAP.md` for candidates. |
