# 3. Architecture, toolchain and engineering health

> Lens: **CTO**. Priority #3.
> TL;DR: a small (~1.6k LOC), well-scoped, local-first React SPA with **no backend of its own**. The architecture is sound for the product. The risks are **stale pre-release dependencies**, **no tests or CI** (until this pass), **dev and prod sharing one database**, and **type-safety bypassed with `@ts-ignore`**, which hid real bugs.

---

## 3.1 System context

```mermaid
flowchart LR
    U((User)) -->|browser| SPA
    subgraph Browser
        SPA["Sup SPA<br/>React 18 + Mantine 6<br/>(static files)"]
        IDB[("IndexedDB<br/>supDatabase")]
        SPA <-->|Dexie 4 + liveQuery| IDB
    end
    GH["GitHub Pages<br/>nathanleiby.github.io/sup"] -->|serves static bundle| SPA
    IDB <-->|dexie-cloud-addon<br/>replication over HTTPS/WebSocket| DC[("Dexie Cloud<br/>z08fbafgx.dexie.cloud<br/>(hosted, 3rd party)")]
    DC -->|email OTP| Mail[[User's inbox]]
```

- **No app server.** Hosting is GitHub Pages (static). Persistence, sync, auth and access control are all delegated to **Dexie Cloud**.
- **Offline-first.** All reads and writes hit local IndexedDB, and the addon syncs in the background. The UI works offline after the first login.
- **Auth.** `requireAuth: true`, so Dexie Cloud shows its built-in email + OTP dialog before the DB opens. Every row is owned by the logged-in user's private realm.

## 3.2 Code map

```
src/
├── main.tsx                 # Entry: renders <App/> in StrictMode
├── App.tsx                  # Theme/color-scheme providers + route table (HashRouter)
├── Root.tsx                 # Layout: AppShell + Header + Spotlight (⌘K) + storage persistence
├── HeaderWithTabs.tsx       # Logo, sync status, tabs, Focus, Sync, user
├── db.ts                    # ★ Dexie schema, types, Dexie Cloud config, updateTodo helper
├── bootstrap.ts             # navigator.storage.persist() so the browser doesn't evict IndexedDB
├── colors.ts                # Palette used for tag colors
├── DailyTimeline.tsx        # /timeline
├── Settings.tsx             # /settings (dark mode)
├── dexie-react-hooks/       # Vendored copy of dexie-react-hooks (useLiveQuery/useObservable)
├── Sups/
│   ├── SupsTable.tsx        # /sups (mantine-datatable)
│   ├── Sup.tsx, SupCard.tsx # /sups/:id (read view)
│   ├── CreateOrEditSup.tsx  # /sups/create, /sups/:id/edit (Mantine form + zod)
│   ├── FocusSupButton.tsx   # Header "Focus" → full-screen latest Sup
│   ├── supLoader.ts         # react-router loader: fetch one Sup by :itemId
│   └── supLinks.ts (+test)  # URL builder for "Add Sup from todo"
└── Todos/
    ├── Todos.tsx            # /todos (mantine-react-table) + filter bar
    ├── Todo.tsx             # /todos/:id read view + TodoTimeline
    ├── TodoTimeline.tsx     # Sups linked to one todo
    ├── CreateOrEditTodo.tsx # /todos/create, /todos/:id/edit (Mantine form)
    ├── todoLoader.ts        # react-router loader: fetch one Todo
    ├── Value.tsx            # Tag pill + tag dropdown item components
    ├── CheckboxStarIcon.tsx # Star icon for the "starred" checkbox
    ├── tagColor.ts (+test)  # Tag name → deterministic Mantine color
    └── todoFilters.ts(+test)# Pure filter/tag helpers for the Todos page
```

### Component and route tree

```mermaid
flowchart TD
    App["App<br/>ColorSchemeProvider · MantineProvider"] --> Router["RouterProvider (createHashRouter)"]
    Router --> Root["Root<br/>SpotlightProvider · AppShell"]
    Root --> Header["HeaderWithTabs<br/>useObservable(currentUser, syncState)"]
    Header --> FocusBtn["FocusSupButton<br/>useLiveQuery(latest sup)"]
    Root --> Outlet{{"Outlet"}}
    Outlet --> Todos["Todos<br/>useLiveQuery(all todos)"]
    Outlet --> Todo["Todo<br/>loader: todoLoader"] --> TT["TodoTimeline<br/>useLiveQuery(sups by todo_id)"]
    Outlet --> CET["CreateOrEditTodo<br/>loader + useLiveQuery(100 todos for tags)"]
    Outlet --> Sups["Sups<br/>useLiveQuery(100 sups)"]
    Outlet --> Sup["Sup<br/>loader: supLoader"]
    Outlet --> CES["CreateOrEditSup<br/>loader + useLiveQuery(100 todos)"]
    Outlet --> TL["DailyTimeline<br/>useLiveQuery(all sups)"]
    Outlet --> Set["Settings"]
```

## 3.3 Data flow

There are **two read patterns**, and they behave differently:

| Pattern | Used by | Reactive? | Consequence |
|---|---|---|---|
| `useLiveQuery(() => db.x...)` | Lists, timelines, header | ✅ Re-renders on any local write *or* synced remote change | Correct for a sync app |
| react-router `loader` (`supLoader`, `todoLoader`) | `/todos/:id`, `/sups/:id`, edit pages | ❌ One-shot fetch on navigation | **Detail pages go stale** if data changes while open (e.g. a sync from another device) |

Writes are direct Dexie calls in event handlers (`db.sups.add`, `db.updateTodo`, …). There's no service layer.

```mermaid
sequenceDiagram
    autonumber
    participant UI as React component
    participant DX as Dexie (IndexedDB)
    participant LQ as liveQuery observers
    participant AD as dexie-cloud-addon
    participant DC as Dexie Cloud
    UI->>DX: db.sups.add({summary, timestamp, todo_id})
    DX-->>UI: id (generated locally, "@id")
    DX-->>LQ: tables changed
    LQ-->>UI: re-render lists/timeline
    DX->>AD: mutation logged
    AD->>DC: push (batched)
    DC-->>AD: ack + remote changes
    AD->>DX: apply remote changes
    DX-->>LQ: tables changed
    LQ-->>UI: re-render (other devices' edits appear)
```

### First load / auth

```mermaid
sequenceDiagram
    participant B as Browser
    participant App as Sup SPA
    participant DC as Dexie Cloud
    B->>App: GET /sup/#/todos
    App->>App: new Dexie("supDatabase") + cloud.configure(requireAuth)
    App->>DC: (no session) → show built-in login dialog
    B->>DC: email
    DC-->>B: one-time code (email)
    B->>DC: code
    DC-->>App: tokens (stored in IndexedDB)
    App->>DC: initial sync (pull)
    App->>App: Root mounts → navigator.storage.persist()
```

## 3.4 Data model and schema

See the ER diagram in [01-product.md](01-product.md#12-domain-model-the-nouns). Schema (`src/db.ts`, version **7**):

```ts
sups:  "@id, timestamp, summary, notes, todo_id"
todos: "@id, created_at, summary, notes, tags, isComplete, isStarred, dueDate"
```

- `@id` is a Dexie Cloud auto-generated, globally unique string key.
- **Over-indexed:** `summary` and `notes` are never queried, so the indexes cost write time and storage for nothing.
- **Mis-indexed:** `tags` should be `*tags` (multiEntry) to support "todos with tag X" queries. Filtering is currently in memory, which is fine at personal scale.
- `isComplete` and `isStarred` are booleans. **IndexedDB can't index booleans**, so those indexes are effectively empty. Use `0|1` if you ever need to query them.
- **Schema changes:** bump `this.version(n)`. Dexie Cloud also needs the new schema. Test against a **dev** cloud DB first (see §3.8).

## 3.5 Toolchain

| Concern | Tool | Version in lockfile | Latest (Dec 2026) | Notes |
|---|---|---|---|---|
| Runtime (dev) | Node via asdf (`.tool-versions`) | 18.17.1 | 22+ LTS | **Node 18 is EOL** (Apr 2025). |
| Language | TypeScript | 5.0.4 | 5.9 / 7 | `strict` on. |
| Bundler / dev server | Vite | 4.3 | 8.x | `base: "/sup/"` for GH Pages. |
| UI | React | 18.2 | 19.x | |
| Components | Mantine (core, dates, form, hooks, spotlight) | 6.0.10 | 9.x | **Biggest upgrade**: v7 dropped Emotion. |
| Tables | mantine-react-table / mantine-datatable | 1.0.0-beta.7 / 2.4 | 1.3 (v6) / 9.x | Two libs doing one job. Consolidate. |
| Routing | react-router-dom (`createHashRouter`) | 6.6 | 7.x | Hash routing because GH Pages has no SPA fallback. |
| Local DB + sync | dexie / dexie-cloud-addon | **4.0.1-alpha.10 / 4.0.1-beta.40** | 4.4.x | **Pre-release pinned with `^`.** Type bugs (see below). |
| Validation | zod (one form) / Mantine `hasLength` (other form) | 3.21 | 4.x | Inconsistent. Pick one. |
| Dates | date-fns (app), dayjs (peer of @mantine/dates) | 2.29 / 1.11 | 4.x | |
| Icons | @tabler/icons-react | 2.17 | 3.x | |
| Lint | ESLint 8 + typescript-eslint 5 + react-hooks | | 9/10 + v8 | Now **0 warnings**, enforced. |
| Test | **Vitest 0.34** *(added this pass)* | | 3.x | Pure-logic unit tests. |
| CI | **GitHub Actions** *(added this pass)* | | | `npm run check` on push/PR. |
| Deploy | `gh-pages` → `gh-pages` branch | 5.0 | 6.x | Manual `npm run deploy` from a laptop. |

### Commands

```bash
npm run dev         # Vite dev server (http://localhost:5173/sup/)
npm run check       # typecheck + lint (0 warnings) + unit tests + build  ← run before every PR
npm test            # vitest run   (npm run test:watch for TDD)
npm run deploy      # check, then publish dist/ to GitHub Pages
```

## 3.6 What changed in this pass

**Bugs fixed** (most were hidden by `@ts-ignore`; removing the ignores made the compiler point at them):

| # | Bug | Where |
|---|---|---|
| 1 | Starring a todo from the list threw `ReferenceError: record is not defined` | `Todos/Todos.tsx` |
| 2 | Sorting the Todos table by Summary / Is Complete compared React elements (meaningless order) | `Todos/Todos.tsx` |
| 3 | Sups table "todo_id" column displayed the **sup's** id instead of the todo's | `Sups/SupsTable.tsx` |
| 4 | "Add Sup (+)" from a todo whose summary contains `&`, `#`, `?` produced a broken prefill | `Sups/supLinks.ts` |
| 5 | No header tab was ever highlighted (read a non-existent `:tabValue` param) | `HeaderWithTabs.tsx` |
| 6 | Sync phase text and Sync button never updated after first render (read `.value` instead of subscribing) | `HeaderWithTabs.tsx` |
| 7 | Date picker marked "today" on the same day number of every displayed month | `Todos/CreateOrEditTodo.tsx` |
| 8 | Focus mode chose the "latest" Sup by primary-key order, not timestamp | `Sups/FocusSupButton.tsx` |
| 9 | `lodash` was imported in 4 files but **not a dependency** (only worked via a transitive dep of a test lib) | `package.json` → replaced with native code |
| 10 | A dead template login page with a fake password form was routed at `/login` | removed |

**Hygiene**
- Fixed `dexie-cloud-addon` types with a `tsconfig` `paths` shim, which removed **all 13 `@ts-ignore`s** in app code. `db.cloud` is now typed.
- Added a `db.updateTodo()` wrapper that isolates the one cast needed for the Dexie alpha's broken `UpdateSpec` type.
- Removed Create-React-App leftovers (`index.tsx`, `reportWebVitals`, `setupTests`, a broken `App.test.tsx`, `App.css`, `logo.svg`, `public/index.html`) and the unused vendored `usePermissions`.
- Removed unused dependencies (framer-motion, react-hook-form, react-icons, web-vitals, testing-library ×3, @types/jest, duplicated typescript/@types). `npm ci` installs ~100 fewer packages.
- Bundle: **1,238 KB → 1,151 KB** minified (**368 → 337 KB gzip**).
- Lint: 1 error + 29 warnings → **0 / 0**, enforced with `--max-warnings 0`.
- Added unit tests (13), including a snapshot that locks tag colors, since a change would recolor every user's tags. Verified the refactored `tagToColor` matches the original on 5,000 random strings.
- Added CI, `npm run check`, `.env.example`, and `VITE_DEXIE_CLOUD_URL` to point dev at a separate DB.
- Timeline day headers: `01-12-2026` → `Tue, Dec 1, 2026` (also removes the DD-MM vs MM-DD ambiguity).

> ⚠️ **Not runtime-verified.** Dexie Cloud requires an interactive email-OTP login, so these changes were verified by typecheck, lint, unit tests and build, but **not** by clicking through the app. Run the [smoke test](smoke-test.md) before deploying.

## 3.7 Tech-debt register (open)

| ID | Debt | Risk | Fix | Effort |
|---|---|---|---|---|
| T1 | **Dexie alpha / Cloud addon beta**, ranged with `^` on pre-releases | Breakage on reinstall; type bugs; unpatched issues | Upgrade to stable 4.x. Drop the `paths` shim, the `updateTodo` cast, and the vendored hooks (use the `dexie-react-hooks` package). Verify on a dev DB. | M |
| T2 | **Dev and prod share one Dexie Cloud DB** by default | Local experiments or schema bumps touch real data | Create a dev DB (`npx dexie-cloud create`), set `.env.local`, whitelist `localhost` | S |
| T3 | **Mantine 6 → 7+** (Emotion → CSS modules, prop renames, `createStyles` removed) | Every design investment in v6 is throwaway | Do it *before* the design overhaul. ~15 files touched. | M–L |
| T4 | Two table libraries | Inconsistent UX, bundle weight | Pick one (mantine-react-table has the richer API) or a plain `Table` | S–M |
| T5 | Detail/edit pages use one-shot router loaders | Stale views after sync | Use `useLiveQuery` keyed on `:itemId`, and delete the loaders | S |
| T6 | No error boundary | A Dexie error shows react-router's default error screen | Add `errorElement` on the root route with a friendly retry | S |
| T7 | Writes scattered in components, no domain layer | Hard to test; duplicated logic (create/update) | `src/data/todos.ts`, `src/data/sups.ts` with typed functions, tested with `fake-indexeddb` | M |
| T8 | Schema over- and mis-indexed (§3.4) | Wasted writes; can't query by tag | Next schema bump: drop `summary`/`notes` indexes, `tags` → `*tags` | S |
| T9 | Pickers limited to 100 most recent todos | Can't link older todos; tags disappear from suggestions | Query all (cheap locally) or async search | S |
| T10 | 1.15 MB single JS chunk | Slow first load on mobile | Route-level `lazy()` + `manualChunks` for vendor | S |
| T11 | Hash routing (`/#/todos`) | Ugly URLs | Optional: add a `404.html` SPA fallback for GH Pages, or move to Netlify/Vercel/Cloudflare Pages | S |
| T12 | Node 18 EOL, Vite 4, React Router 6, ESLint 8 | Security and support | Bump in order (see §3.9) | M |
| T13 | Deploys from a laptop | Unreproducible; can ship unchecked code | GH Action: deploy on tag or main after `check` | S |
| T14 | Row types have optional `id` | `row.id!` everywhere | Split `NewTodo` vs `Todo` types | S |
| T15 | No integration/E2E tests | UI regressions | Playwright against a dev Dexie Cloud DB with a test account, or with the cloud addon stubbed | M |

## 3.8 Environments

| Env | URL | Dexie Cloud DB | How |
|---|---|---|---|
| prod | https://nathanleiby.github.io/sup | `z08fbafgx` | `npm run deploy` (→ CI later, T13) |
| dev (local) | http://localhost:5173/sup/ | **prod by default** → set `VITE_DEXIE_CLOUD_URL` | `cp .env.example .env.local` |

Dexie Cloud CLI (`npx dexie-cloud …`) manages DBs, whitelisted origins, and import/export. `dexie-cloud.json` / `dexie-cloud.key` are git-ignored. **Never commit them.**

## 3.9 Recommended upgrade sequence

The codebase is small, so upgrades are cheap now and more expensive with every feature added. Do them **before** Phase 2 product work, one PR each, with `npm run check` and the smoke test after each.

```mermaid
flowchart LR
    A["1 · Node 22<br/>.tool-versions + CI"] --> B["2 · Vite 5/6 + Vitest 2/3<br/>+ ESLint 9 flat config"]
    B --> C["3 · Dexie 4 stable<br/>+ dexie-react-hooks pkg<br/>(on DEV cloud DB)"]
    C --> D["4 · Mantine 7+<br/>+ one table lib<br/>(design system lands here)"]
    D --> E["5 · React 19 +<br/>React Router 7"]
```

Rationale for the order: tooling first (unblocks everything, low risk); then data (highest blast radius, so isolate it); then UI framework (largest diff, and it coincides with the design rework); then framework majors last.

## 3.10 Engineering principles going forward

1. **No `@ts-ignore`.** If a library's types are wrong, wrap it once in a typed helper with a comment (see `db.updateTodo`).
2. **Pure logic lives in `.ts` files with tests**; components stay thin.
3. **Live data everywhere**: use `useLiveQuery`, not loaders, for anything synced.
4. **Every schema change** goes through a dev DB, a version bump, and a written note in the PR.
5. **`npm run check` green** before merge. CI enforces it.
6. Keep dependencies **few and stable**: no pre-releases in `dependencies`.
