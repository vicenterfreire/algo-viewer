# Git Hooks — Pre-Commit Verify

## Purpose

Run the same gate locally that defines "done" in `AGENTS.md`: TypeScript
type-check plus unit tests. This prevents committing code that breaks the
runtime or the build story.

## What it does

`hooks/pre-commit` runs:

```sh
npm run verify
```

which expands to:

```sh
tsc --noEmit
vitest run
```

If either step fails, the commit is blocked.

## Activation (per clone)

Git does not activate tracked hooks automatically. From the repository root:

```bash
git config core.hooksPath hooks
```

To verify:

```bash
git config core.hooksPath   # prints: hooks
```

To disable temporarily:

```bash
git commit --no-verify
```

Use `--no-verify` only for documentation-only or emergency commits, and record
the reason in `CONTEXT.md` if it affects a task.

## Requirements

- Node.js 20+ and `npm install` completed.
- The hook is a POSIX shell script; on Windows it runs through Git for Windows'
  bundled shell.
- Line endings for `hooks/*` are pinned to LF by `.gitattributes`.

## Why not Husky?

A single, dependency-free script is enough for one hook. Husky adds a
package-level install step and config for no MVP benefit. Revisit if the hook
set grows (commitlint, staged linting).

## Diagram

```mermaid
flowchart LR
  A[git commit] --> B{core.hooksPath = hooks?}
  B -->|no| C[Hook skipped]
  B -->|yes| D[hooks/pre-commit]
  D --> E[tsc --noEmit]
  E -->|fail| F[Block commit]
  E -->|pass| G[vitest run]
  G -->|fail| F
  G -->|pass| H[Commit created]
```
