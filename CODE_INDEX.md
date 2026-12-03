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
| Styles | src/styles/global.css | Design tokens and layout styles | CSS variables, `.workspace`, `.panel` |
| Build config | vite.config.ts | Vite + React plugin | `defineConfig` |
| TS config | tsconfig.json | Strict TypeScript, bundler resolution | — |
| Document | index.html | HTML entry | `#root` |
| Manifest | package.json | Scripts and approved dependencies | `dev`, `build`, `verify` |

## Planned modules (added as tasks land)

| Task | Planned modules |
|---|---|
| TASK-004 | `src/runtime/{protocol,graphModel,graphRecorder,sandboxWorker,runner}.ts`, `tests/graphModel.test.ts`, `tests/graphRecorder.test.ts` |
| TASK-005 | `src/visualization/{layout,graphRenderer}.ts`, `src/components/GraphViewPanel.tsx`, `tests/layout.test.ts` |
| TASK-006 | `src/components/{Toolbar,StatusBar,ConsolePanel}.tsx`, `tests/replay.test.ts` |
