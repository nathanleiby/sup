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
