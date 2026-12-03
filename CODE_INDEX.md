# CODE_INDEX — Module Map

Consult this before searching. Update on every file add, move, or rename.

| Module | Path | Purpose | Key symbols |
|---|---|---|---|
| Git hook | hooks/pre-commit | Runs `npm run verify` before commits | _(shell)_ |
| Governance | AGENTS.md | Project rules and boundaries | — |
| Task board | CONTEXT.md | Task registry and handoff | — |
| Roadmap | ROADMAP.md | Post-MVP ideas | — |

## Planned modules (added as tasks land)

| Task | Planned modules |
|---|---|
| TASK-002 | `src/main.tsx`, `src/App.tsx`, `src/styles/global.css`, build config |
| TASK-003 | `src/components/CodeEditorPanel.tsx`, `src/samples/breadthFirstSearch.ts`, `src/theme/editor.ts` |
| TASK-004 | `src/runtime/{protocol,graphModel,graphRecorder,sandboxWorker,runner}.ts`, `tests/graphModel.test.ts`, `tests/graphRecorder.test.ts` |
| TASK-005 | `src/visualization/{layout,graphRenderer}.ts`, `src/components/GraphViewPanel.tsx`, `tests/layout.test.ts` |
| TASK-006 | `src/components/{Toolbar,StatusBar,ConsolePanel}.tsx`, `tests/replay.test.ts` |
