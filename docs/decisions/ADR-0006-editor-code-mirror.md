# ADR-0006: Code Editor — CodeMirror 6

- **Status:** Accepted
- **Date:** 2026-12-02
- **Approval:** Covered by the user's approval of the dev-tool/cozy visual
  direction and "text area" requirement.

## Context

The left panel needs a comfortable place to write JavaScript: syntax
highlighting, line numbers, undo/redo, bracket matching, and a dark theme that
matches the UI. A plain `<textarea>` would work but feels unfinished for a
developer tool and offers no highlighting for a learning audience.

## Decision

Use **CodeMirror 6** with:

- `basicSetup` (line numbers, history, bracket matching, selection drawing),
- `@codemirror/lang-javascript` for highlighting,
- `@codemirror/theme-one-dark` as the base, overridden with a small custom
  theme so the editor blends into the app palette,
- a `Mod-Enter` keymap that triggers Run,
- `EditorView.lineWrapping`.

The editor is wrapped in one component (`CodeEditorPanel`) that owns the
EditorView lifecycle and reports changes upward. The app stores only the code
string; no editor state leaks into the runtime.

## Consequences

- Adds a focused set of CodeMirror packages; they are tree-shaken and static.
- Highlighting improves readability and makes errors easier to locate.
- The editor theme is intentionally close to One Dark, with our background and
  accent colors, avoiding a second visual language.
- Autocomplete for the `graph` API is not included; it is a roadmap item.

## Alternatives Considered

- **Styled `<textarea>`**: lightest, but no highlighting and weaker ergonomics.
- **Monaco**: powerful, but heavy and opinionated for a small two-panel app.
- **Ace**: mature, but older API and less natural React integration.

## Diagram (Mermaid)

```mermaid
flowchart LR
  CD[Code string in React state] -->|initial/updated docs| ED[CodeMirror EditorView]
  ED -->|onChange| CD
  ED -->|Mod-Enter| RUN[Run handler]
  TH[Custom theme + one-dark] --> ED
  JS[javascript language] --> ED
```
