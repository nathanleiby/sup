# Project Instructions for AI Agents

This file provides instructions and context for AI coding agents working on this project.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:1105d646 -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md for details and anti-patterns.

## Agent Context Profiles

The managed Beads block is task-tracking guidance, not permission to override repository, user, or orchestrator instructions.

- **Conservative (default)**: Use `bd` for task tracking. Do not run git commits, git pushes, or Dolt remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands.
- **Minimal**: Keep tool instruction files as pointers to `bd prime`; use the same conservative git policy unless active instructions say otherwise.
- **Team-maintainer**: Only when the repository explicitly opts in, agents may close beads, run quality gates, commit, and push as part of session close. A current "do not commit" or "do not push" instruction still wins.

## Session Completion

This protocol applies when ending a Beads implementation workflow. It is subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** - Create beads for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **Handle git/sync by active profile**:
   ```bash
   # Conservative/minimal/default: report status and proposed commands; wait for approval.
   git status

   # Team-maintainer opt-in only, unless current instructions forbid it:
   git pull --rebase
   git push
   git status
   ```
5. **Hand off** - Summarize changes, validation, issue status, and any blocked sync/commit/push step

**Critical rules:**
- Explicit user or orchestrator instructions override this Beads block.
- Do not commit or push without clear authority from the active profile or the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.
<!-- END BEADS INTEGRATION -->


## Build & Test

```bash
npm ci
npm run check   # typecheck + lint (--max-warnings 0) + vitest + build. Must pass before finishing any change.
npm test        # unit tests only (npm run test:watch for TDD)
npm run dev     # http://localhost:5173/sup/
```

The UI can't be driven end-to-end without an interactive email-OTP login (Dexie Cloud). When a change is only verified by `npm run check`, say so and point to `docs/smoke-test.md`.

## Architecture Overview

Sup is a local-first React SPA (Vite, Mantine 6, React Router 6 hash routing) served from GitHub Pages. Storage, sync and auth all go through Dexie (IndexedDB) and Dexie Cloud. There is no backend. Two entities: **todos** and **sups** (timestamped "what I'm doing now" check-ins, optionally linked to a todo). Schema and types are in `src/db.ts`. Full handbook (product, design, architecture, business, roadmap): `docs/README.md`.

## Conventions & Patterns

- **No `@ts-ignore`.** If a library type is wrong, wrap the call once in a typed helper with a comment (example: `db.updateTodo` in `src/db.ts`).
- Put pure logic in `.ts` files next to the feature, with a `*.test.ts`. Keep components thin.
- Read synced data with `useLiveQuery` (`src/dexie-react-hooks`), not router loaders. The loaders are legacy (tech debt T5 in `docs/03-architecture.md`).
- Schema changes: bump `this.version(n)` in `src/db.ts` and note it in the PR. Never test schema changes against the prod Dexie Cloud DB (set `VITE_DEXIE_CLOUD_URL` in `.env.local`).
- Tag colors are derived from the tag name (`src/Todos/tagColor.ts`). The snapshot test guards against accidentally recoloring every user's tags.
- `src/dexie-react-hooks/` is vendored third-party code, excluded from lint. Don't edit it; replace it with the npm package when upgrading Dexie.
