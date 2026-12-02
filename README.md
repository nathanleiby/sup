# Sup

A personal, local-first **todo list + "what am I doing right now?" log**. Post a *Sup* when you start something, optionally linked to a todo. Your Sups become a daily timeline and a history for each todo. Works offline and syncs across devices.

Live: https://nathanleiby.github.io/sup (sign in with email; data syncs via [Dexie Cloud](https://dexie.org/cloud/)).

📚 **Project handbook (product, design, architecture, business, roadmap): [docs/](docs/README.md)**

## Development

### Prerequisites

Node is pinned in `.tool-versions` (managed by [asdf](https://asdf-vm.com)):

```bash
brew install asdf
asdf plugin add nodejs https://github.com/asdf-vm/asdf-nodejs.git
asdf install
npm ci
```

### Use a dev database (recommended)

By default, local dev syncs with the **production** Dexie Cloud database. To work against a separate one:

```bash
npx dexie-cloud create                         # creates a new DB
npx dexie-cloud whitelist http://localhost:5173
cp .env.example .env.local                     # set VITE_DEXIE_CLOUD_URL
```

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5173/sup/ |
| `npm test` / `npm run test:watch` | Unit tests (Vitest) |
| `npm run check` | Typecheck + lint (0 warnings) + tests + build. Run before every PR; CI runs it too. |
| `npm run deploy` | `check`, then publish `dist/` to GitHub Pages |

Before deploying changes that touch data, sync, or routing, run the [manual smoke test](docs/smoke-test.md).

### Task tracking (beads)

Work items live in [beads](https://github.com/gastownhall/beads) (`bd`), not in GitHub issues or TODO files. Issues are stored in a local Dolt DB and synced via `refs/dolt/data` on the git remote; `.beads/issues.jsonl` is a read-only export.

```bash
bd ready                    # unblocked work, by priority
bd show <id>                # details, parent epic, dependencies
bd update <id> --claim      # start work
bd close <id> --reason=...  # finish (reference the commit)
bd create --title=... --type=task|bug|feature --priority=0-4 [--parent=<epic>]
bd dolt pull                # pull issues from another machine (push is automatic)
```

The roadmap phases in [docs/05-roadmap.md](docs/05-roadmap.md) map to epics (`bd list --type=epic`). AI agents: see [CLAUDE.md](CLAUDE.md) and run `bd prime` for the full workflow.
