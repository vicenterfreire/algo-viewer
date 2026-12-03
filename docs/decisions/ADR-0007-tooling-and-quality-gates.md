# ADR-0007: Tooling and Quality Gates — Vitest, Type-Check, Pre-Commit Hook

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** User asked to initialize git and commit each step; RECIPE.md
  mandates tests as part of the code and automation for recurring tasks.

## Context

The graph reducer, recorder validation, layout math, and replay derivation are
pure logic that can be tested without a browser. The project also needs a
repeatable gate so documentation, types, and tests do not drift. RECIPE.md
requires hooks when they automate recurring work.

## Decision

- Use **Vitest** for unit tests under `tests/` with the Node environment (no
  DOM dependency).
- `npm run verify` = `tsc --noEmit` + `vitest run`.
- `npm run build` = type-check + `vite build`.
- Ship a **pre-commit hook** at `hooks/pre-commit` that runs `npm run verify`.
  Activation is documented in `docs/integrations/git-hooks.md` and performed
  with `git config core.hooksPath hooks`.
- ESLint/Prettier are intentionally deferred. TypeScript strict mode and small
  modules are the current guardrails; introducing a formatter is a separate
  ADR if the team wants it.
- Test coverage focuses on behavior shared by worker and UI:
  - graph command reducer,
  - recorder validation and command order,
  - layout determinism and viewport fitting.

## Consequences

- Fast feedback locally and in CI with no browser harness.
- Canvas rendering is not unit-tested; it needs manual smoke checks or a future
  E2E tool.
- The hook requires dependencies to be installed; it is opt-in per clone.
- No linter means naming/style consistency relies on review and AGENTS.md.

## Alternatives Considered

- **Jest**: heavier configuration with ESM/TS; Vitest shares the Vite pipeline.
- **Playwright in MVP**: valuable for canvas smoke tests, but adds browsers and
  time; deferred.
- **ESLint + Prettier now**: useful, but another dependency/config decision not
  needed to validate the product; document and revisit.
- **No hook**: violates the automation guideline and lets verify drift.

## Diagram (Mermaid)

```mermaid
flowchart LR
  DEV[Edit code] --> STAGE[git add]
  STAGE --> HOOK[hooks/pre-commit]
  HOOK --> TC[tsc --noEmit]
  HOOK --> VT[vitest run]
  TC -->|fail| BLOCK[Commit blocked]
  VT -->|fail| BLOCK
  TC -->|pass| OK[Commit]
  VT -->|pass| OK
  OK --> BUILD[npm run build in CI/release]
```
