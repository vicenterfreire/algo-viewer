# Project Recipe — Rules for Agentic Development

> Reusable ruleset. Drop this into any new project as `AGENTS.md` (or
> `RULES.md`) and adapt the specifics. Every rule below is mandatory.

---

## 0. Prime Directive

- Follow SOLID, Clean Code, and KISS in every change.
- When in doubt, choose the simpler solution (KISS) and document the decision.
- Never skip documentation. If code changes, docs change in the same task.
- **Architecture decisions must be proposed to and approved by the user before
  implementation.** Do not silently pick an architecture.

---

## 1. Decisions Must Be Documented (Markdown)

- Every architectural, technical, or product decision is an ADR under
  `docs/decisions/`.
- Format: `ADR-NNNN-short-kebab-title.md`, numbered sequentially, never renumbered.
- Each ADR contains: **Context**, **Decision**, **Consequences**,
  **Alternatives considered**, and a **Mermaid diagram**.
- Code references the ADR that justifies it.
- No implicit decisions.

---

## 2. Features Must Be Documented (Markdown)

- Every feature lives in `docs/features/<feature-name>.md`, written **before**
  implementation.
- Required sections: Overview; User value / problem solved; Scope (in/out);
  Dependencies; Task breakdown (minor tasks); Acceptance criteria; Mermaid
  diagrams (architecture + flow).

---

## 3. MCP Servers and Hooks

- If an MCP server or hook (git, build, agent, etc.) can automate or assist a
  recurring task, **build it**.
- MCP servers under `mcp/`, hooks under `hooks/`.
- Document each in `docs/integrations/<name>.md`.
- Reuse before reinventing.

---

## 4. Mermaid Diagrams Are Mandatory

- Every ADR and every implemented module has at least one Mermaid diagram
  (flowchart, sequence, class, ER, state, gitGraph).
- Keep diagrams in sync with code.

---

## 5. Minor Tasks + Context File (Agent Handoff)

- Break every feature into **minor tasks** (small, independently completable,
  ~<= 1 day).
- Register all tasks in `CONTEXT.md` (root) with status:
  `pending` | `in-progress` | `done` | `blocked`.
- `CONTEXT.md` is the **handoff artifact**: an agent stopping mid-task must
  update status + next steps so another agent continues.
- Never leave a task `in-progress` without a "next step" note.

### Task template

```markdown
### TASK-XXX: <short title>
- Feature: <feature doc link>
- Status: pending | in-progress | done | blocked
- Context: <what is needed to start>
- Problem solved: <user/system problem>
- Architecture design: <approach + mermaid ref>
- Acceptance criteria: <measurable checks>
- Next steps: <concrete next action>
- Notes: <decisions, blockers, links>
```

---

## 6. Code Index (No Wasted Tokens)

- Maintain `CODE_INDEX.md` (root): module -> file path -> purpose -> key symbols.
- Update on every file add/move/rename.
- Consult before searching the codebase.

### Entry template

```markdown
| Module | Path | Purpose | Key symbols |
|---|---|---|---|
| auth | src/auth/login.ts | Handles login flow | login(), logout() |
```

---

## 7. Feature Task Requirements

Every task must state: **Context**, **Problem solved**, **Architecture design**
(with Mermaid), **Acceptance criteria**, **Next steps**. A task missing any is
incomplete and must not be started.

---

## 8. SOLID, Clean Code, KISS

- Single Responsibility, Open/Closed, Liskov, Interface Segregation, Dependency
  Inversion.
- Clean Code: meaningful names, small functions, DRY, clear intent, comments only
  when needed, no dead code.
- KISS: simplest solution that works; avoid premature abstraction; YAGNI.
- Prefer composition over inheritance. Keep dependencies minimal.
- Tests are part of the code.

---

## 9. Git Commits (Semantic + WIP Marking)

- Conventional Commits: `<type>(<scope>): <subject>`.
  Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`,
  `perf`, `style`.
- Incomplete work must be marked `wip:` and reflected in `CONTEXT.md`.
- SemVer in manifest: PATCH fixes/docs/chore, MINOR features, MAJOR breaking.
- One logical change per commit; small and reviewable.
- Reference `TASK-XXX` and `ADR-XXXX` in commit body.

---

## 10. Branching and PR Workflow

- Never commit directly to `main`. Create a branch first.
- Branch names: `feature/<slug>`, `bugfix/<slug>`, `hotfix/<slug>`,
  `docs/<slug>`, `test/<slug>`, `chore/<slug>`.
- One branch per task/feature; open a PR/review into `main`; merge only after
  approval.

---

## Agent Protocol (How to Work)

1. Read rules, `CONTEXT.md`, and `CODE_INDEX.md` before any work.
2. Pick a `pending` task; set to `in-progress`.
3. **Create a branch** for the work before editing code.
4. Confirm feature doc and ADR exist; create if missing (get user approval for
   architecture).
5. Implement in small, reviewable steps.
6. Update `CONTEXT.md`, `CODE_INDEX.md`, and docs alongside code.
7. Set task to `done` only with evidence (tests/acceptance criteria).
8. If stopping mid-task: write status + next steps in `CONTEXT.md`.

---

## Conventional File Layout

```
/
  AGENTS.md (or RULES.md)   # this recipe
  CONTEXT.md                # task registry / handoff
  CODE_INDEX.md             # code map
  ROADMAP.md                # feature ideas
  docs/
    decisions/              # ADRs
    features/               # feature docs
    integrations/           # MCP / hooks docs
    design/                 # design prompts
  src/ (or lib/)            # application code
  mcp/                      # MCP servers
  hooks/                    # git hooks
  tests/                    # tests
  scripts/                  # helper scripts
  output/                   # MCP logs (gitignored)
```

---

## Templates

### ADR template

```markdown
# ADR-NNNN: Title

- **Status:** Proposed | Accepted | Deprecated
- **Date:** YYYY-MM-DD

## Context
## Decision
## Consequences
## Alternatives Considered
## Diagram (Mermaid)
```

### Feature doc template

```markdown
# Feature: Name

## 1. Overview
## 2. User value / problem solved
## 3. Scope (in / out)
## 4. Dependencies
## 5. Task breakdown (minor tasks)
## 6. Acceptance criteria
## 7. Mermaid diagrams
```

---

## Change Log

- Initial version.
