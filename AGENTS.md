# AGENTS.md — Working Rules for Algo Viewer

This file adapts `RECIPE.md` to this project. Every rule is mandatory.
`RECIPE.md` remains the source of the generic ruleset; this file wins on
project-specific details.

## 0. Prime Directive

- Follow SOLID, Clean Code, and KISS in every change.
- When in doubt, choose the simpler solution and document the decision.
- Never skip documentation. Code changes ship with doc changes.
- **Architecture decisions are proposed to and approved by the user before
  implementation.** The user is the architect; agents execute.

## 1. Approved stack and boundaries

| Concern | Choice | ADR |
|---|---|---|
| Build + UI | Vite + React + TypeScript | `docs/decisions/ADR-0001-frontend-stack.md` |
| Graph rendering | Cytoscape.js | `docs/decisions/ADR-0002-graph-rendering.md` |
| Code execution | Web Worker + `new Function` + timeout | `docs/decisions/ADR-0003-code-execution-sandbox.md` |
| Code ↔ graph contract | Imperative command log | `docs/decisions/ADR-0004-graph-api-contract.md` |
| Editor | CodeMirror 6 | `docs/decisions/ADR-0006-editor-code-mirror.md` |
| Quality gates | Vitest + `tsc --noEmit` + pre-commit hook | `docs/decisions/ADR-0007-tooling-and-quality-gates.md` |
| Step playback | Cursor over the command log | `docs/decisions/ADR-0008-step-playback.md` |
| Edge options | Per-edge `directed` / `weight` flags | `docs/decisions/ADR-0009-directed-weighted-edges.md` |
| Visual editing | Sketch-to-code generated calls | `docs/decisions/ADR-0010-sketch-to-code-editing.md` |

Do not add a dependency, renderer, database, or backend without a new ADR and
user approval.

## 2. Layout

```
/
  AGENTS.md
  CONTEXT.md
  CODE_INDEX.md
  ROADMAP.md
  RECIPE.md
  docs/{decisions,features,design,integrations}/
  hooks/                    # git hooks
  public/                   # static assets (favicon)
  src/
    components/             # presentational React components
    runtime/                # sandbox protocol, graph model, worker
    visualization/          # Cytoscape adapter + layout math
    samples/                # preloaded example algorithms
    styles/                 # design tokens + global CSS
    theme/                  # editor theme
    utils/                  # small pure helpers (formatting)
  tests/                    # Vitest unit tests
```

Keep `src/runtime/` and `src/visualization/` free of React imports. React lives
in `src/components/` and `src/App.tsx` only. This keeps the model testable and
portable to a future step debugger.

## 3. Task protocol

1. Read this file, `CONTEXT.md`, and `CODE_INDEX.md`.
2. Pick a `pending` task, set it `in-progress` with a next step.
3. Create a branch (`feature/<slug>`, `fix/<slug>`, `docs/<slug>`, ...).
4. Confirm the feature doc and any ADR exist. New architecture requires user
   approval first.
5. Implement in small, reviewable steps.
6. Update `CONTEXT.md`, `CODE_INDEX.md`, and docs alongside code.
7. Mark `done` only with evidence: tests and/or documented acceptance checks.
8. If stopping mid-task, record status + concrete next step in `CONTEXT.md`.

## 4. Commits and branches

- Conventional Commits: `<type>(<scope>): <subject>`.
  Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`,
  `perf`, `style`.
- Never commit directly to `main`. Work on a branch and open a PR.
- One logical change per commit. Reference `TASK-XXX` and `ADR-XXXX` in the
  body.
- Incomplete work is `wip:` and must be reflected in `CONTEXT.md`.
- SemVer in `package.json`: patch for fixes/docs/chore, minor for features,
  major for breaking changes.

## 5. Definition of done

A task is done only when:

- Acceptance criteria in its feature doc / task entry are met.
- `npm run verify` passes (type-check + unit tests).
- `npm run build` succeeds for changes that touch the app.
- `CODE_INDEX.md` lists any new or moved modules.
- Diagrams and docs still match the code.
- The task is committed with the right type/scope.

## 6. Coding rules

- Small functions and components with one reason to change.
- Meaningful names; no dead code; comments only where intent is not obvious.
- Prefer composition over inheritance; keep dependencies minimal.
- Runtime graph logic is pure and testable. Side effects belong to the worker
  entry point, the renderer, or React components.
- User-facing errors must be short, actionable, and non-scary.
- No `any` unless isolated and justified. Prefer discriminated unions.

## 7. Product guardrails

- The UI should feel like a cozy developer tool: calm palette, monospace code,
  soft contrast, no overwhelming chrome.
- The left panel is code; the right panel is the graph. That split is the
  product.
- The graph is driven by code only in the MVP. No visual graph editing.
- Keep the command log future-proof for step-by-step playback: every mutation
  is recorded with its order, and every console line carries the step index it
  happened at.
- Never run user code on the main thread.

## 8. Mermaid and ADRs

Every ADR and every module has at least one Mermaid diagram. When a module's
responsibility changes, update its diagram in the relevant feature doc or ADR.
