# CODE_INDEX — Module Map

Consult this before searching. Update on every file add, move, or rename.

| Module | Path | Purpose | Key symbols |
|---|---|---|---|
| Git hook | hooks/pre-commit | Runs `npm run verify` before commits | _(shell)_ |
| Governance | AGENTS.md | Project rules and boundaries | — |
| Task board | CONTEXT.md | Task registry and handoff | — |
| Roadmap | ROADMAP.md | Post-MVP ideas | — |
| Entry | src/main.tsx | Mounts React into `#root` | `createRoot` |
| App shell | src/App.tsx | Two-panel workspace shell | `App` |
| Editor panel | src/components/CodeEditorPanel.tsx | CodeMirror wrapper + run shortcut | `CodeEditorPanel` |
| Sample | src/samples/breadthFirstSearch.ts | Preloaded BFS snippet | `breadthFirstSearchSample` |
| Editor theme | src/theme/editor.ts | One Dark overrides for app palette | `algoEditorTheme` |
| Protocol | src/runtime/protocol.ts | Worker request/response + console/error types | `SandboxRequest`, `SandboxResponse`, `ConsoleEntry`, `RuntimeError` |
| Graph model | src/runtime/graphModel.ts | Pure graph state, commands, reducer, edge identity | `GraphCommand`, `applyCommand`, `deriveGraphState`, `edgeKey` |
| Recorder | src/runtime/graphRecorder.ts | Validates and records `graph` API calls | `createGraphRecorder`, `GraphApi` |
| Snippet executor | src/runtime/executeSnippet.ts | Runs a snippet, captures console + errors | `executeSnippet`, `formatLogValue` |
| Worker entry | src/runtime/sandboxWorker.ts | Dedicated worker message loop | `workerScope.onmessage` |
| Runner | src/runtime/runner.ts | Main-thread worker lifecycle, timeout, cancellation | `runInSandbox`, `SandboxResult` |
| Test config | vitest.config.ts | Node-environment unit tests | `defineConfig` |
| Tests | tests/graphModel.test.ts | Reducer behavior | 14 cases |
| Tests | tests/graphRecorder.test.ts | Validation + command order | 11 cases |
| Tests | tests/executeSnippet.test.ts | Execution, console, errors, async | 7 cases |
| Styles | src/styles/global.css | Design tokens and layout styles | CSS variables, `.workspace`, `.panel` |
| Build config | vite.config.ts | Vite + React plugin | `defineConfig` |
| TS config | tsconfig.json | Strict TypeScript, bundler resolution | — |
| Document | index.html | HTML entry | `#root` |
| Manifest | package.json | Scripts and approved dependencies | `dev`, `build`, `verify` |

## Planned modules (added as tasks land)

| Task | Planned modules |
|---|---|
| TASK-005 | `src/visualization/{layout,graphRenderer}.ts`, `src/components/GraphViewPanel.tsx`, `tests/layout.test.ts` |
| TASK-006 | `src/components/{Toolbar,StatusBar,ConsolePanel}.tsx`, `tests/replay.test.ts` |
