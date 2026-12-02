# 5. Roadmap and operating process

> This turns docs 01–04 into a sequenced plan with exit criteria, plus the working process for executing it.
> Effort assumes one person working evenings and weekends. Adjust freely; the **order** matters more than the dates.

---

## 5.1 The plan on one page

```mermaid
flowchart LR
    P0["Phase 0 · Stabilize<br/>~1 week<br/>Safe to change"] --> P1["Phase 1 · Foundations<br/>~2–3 weeks<br/>Modern stack + table stakes"]
    P1 --> P2["Phase 2 · The Sup loop<br/>~3–4 weeks<br/>Fast capture → useful output"]
    P2 --> G1{"Gate 1<br/>Am I using it daily?"}
    G1 -- yes --> P3["Phase 3 · Polish + peers<br/>~4 weeks<br/>Mobile, review, 5–10 users"]
    G1 -- no --> Stop["Maintain lightly<br/>or narrow scope"]
    P3 --> G2{"Gate 2<br/>Do peers stick/pay?"}
    G2 -- yes --> B["Plan indie product (04-business §4.4)"]
    G2 -- no --> A["Personal tool, done 🎉"]
```

**Why this order:**
- **Stabilize first** so that every later change is safe: dev DB, CI, smoke test.
- **Upgrade before redesigning.** Mantine 6 → 7+ rewrites styling, so design work on v6 would be thrown away. At ~1.6k LOC the upgrade is the cheapest it will ever be.
- **Table stakes ride along with foundations** (delete, export, real read views), because they touch the same files the upgrade touches.
- **Then go all-in on the differentiator** (Quick Sup → durations → standup export), and measure.

## 5.2 Phase details

### Phase 0: Stabilize ✅ mostly done in this pass
| Item | Status | Exit criteria |
|---|---|---|
| Docs (this folder), code map, diagrams | ✅ | — |
| Fix bugs hidden by `@ts-ignore`; remove dead code and deps | ✅ | `npm run check` green |
| Unit tests + CI workflow | ✅ | CI green on GitHub |
| **Create a dev Dexie Cloud DB** and set `.env.local` (T2) | ⬜ | Local dev never touches prod data |
| Run the [smoke test](smoke-test.md) on dev, then deploy | ⬜ | All smoke steps pass in prod |
| **Export a JSON backup of prod data** before any upgrades (`npx dexie-cloud export`) | ⬜ | Backup file stored outside the repo |

### Phase 1: Foundations (tech-led, with product table stakes)
| # | Item | Ref | Exit criteria |
|---|---|---|---|
| 1.1 | Node 22, Vite 5+, Vitest current, ESLint 9 | T12 | CI green; dev server works |
| 1.2 | Dexie 4 stable + `dexie-react-hooks` package. Remove the shim, cast and vendored hooks. | T1 | Smoke test on dev DB with a copy of prod data |
| 1.3 | Replace router loaders with live queries; add an error boundary | T5, T6 | Edit on device A shows on device B's open detail page |
| 1.4 | Data layer `src/data/*` + tests with `fake-indexeddb` | T7 | All writes go through it; ≥ 1 test per function |
| 1.5 | Mantine 7+, one table lib, `theme.ts` tokens (accent, radius, font, type scale) | T3, T4, design §2.6 | No `createStyles`, no `size={36}`; light/dark screenshots in the PR |
| 1.6 | **Delete** todo/sup with undo | P1 | Deleted rows gone on other devices after sync |
| 1.7 | **Read views** (typography, not disabled inputs); `Button component={Link}` | P3, design §2.3 | No disabled inputs on view pages; no raw ids anywhere |
| 1.8 | **Export / import JSON** in the avatar menu | P9 | Round-trip into a fresh dev DB matches the original |
| 1.9 | Remove the 100-todo picker cap; schema v8 (drop text indexes, `*tags`) | P10, T8 | Can link a sup to the oldest todo |
| 1.10 | CI deploy to GH Pages on push to `main` | T13 | No more laptop deploys |

### Phase 2: The Sup loop (product-led)
| # | Item | Ref | Exit criteria |
|---|---|---|---|
| 2.1 | **Quick Sup**: hotkey `s` from anywhere → one-line input, optional todo picker, `⏎` saves, no navigation | P2 | Median capture ≤ 3 s (time yourself) |
| 2.2 | **Today** as home: Now card, today's Sups, starred/due todos | P4, design §2.5 | `/` lands on Today |
| 2.3 | **Inferred durations** (until next Sup; cap at end of day and at a configurable idle limit) | P5 | Shown per Sup, per todo, per day |
| 2.4 | **Standup export**: "Yesterday / Today" markdown, copy button | P6 | Used for a real standup 3× in a week |
| 2.5 | **Content search** in Spotlight | P7 | Find any todo or sup by text in ⌘K |
| 2.6 | Editable Sup timestamp (backfill) | P8 | — |
| 2.7 | Focus mode redesign: Now card full-screen with Done / Switch | design §2.3 | — |
| 2.8 | Local-only **stats** page for §1.8 metrics | 01-product §1.8 | Shows Sups/day and % linked |

**→ Gate 1** after 4 weeks of daily use (see [04-business §4.6](04-business.md#46-ceo-operating-cadence)).

### Phase 3: Polish and peers
Mobile-first Today and Quick Sup + installable PWA (P11) · check-in nudges (P12) · weekly Review page (P13) · branded login (design §2.3) · invite 5–10 peers · collect feedback in a GitHub Discussion or a simple form · optional bring-your-own-key AI weekly summary (P14). **→ Gate 2.**

## 5.3 Working process

### Planning
- **Beads (`bd`) is the source of truth** for work (see `CLAUDE.md`). Each phase is an epic; each row in the tables above is a child issue titled with its ID (e.g. `[1.6] Delete todos and sups`), with labels `product` / `design` / `tech`. Phases are chained with dependencies, so `bd ready` only surfaces the current phase's work.
- `bd ready` = what to do next. `bd update <id> --claim` before starting. Keep **≤ 2 items in progress**.
- **Weekly 20-minute review** (Sunday): `bd list`, pick the next week's 1–3 items, and note metric readings on the current phase's epic (`bd comment`).

### Each item follows this loop
1. **Claim the issue.** Make sure it has a problem statement, acceptance criteria (copy "Exit criteria"), and for UI work a sketch (ASCII is fine).
2. **Branch** `feat/1.6-delete` (or `fix/…`, `chore/…`).
3. **Build** with tests for any pure logic. Keep components thin.
4. **`npm run check`** locally. CI must be green.
5. **PR description:** what/why, screenshots (light and dark; add 375 px once mobile is in scope), smoke-test checkbox, schema-change note if any.
6. **Merge → deploy** (CI after 1.10). Run the [smoke test](smoke-test.md) against prod for anything touching data or auth.
7. **Dogfood** for a day before calling it done.

### Definition of Done
- [ ] Acceptance criteria met
- [ ] `npm run check` green locally and in CI
- [ ] New pure logic has unit tests
- [ ] No new `@ts-ignore`, `any`, or ESLint disables without a written reason
- [ ] UI: screenshots in light and dark; no raw ids; keyboard reachable
- [ ] Data: tested against the **dev** Dexie Cloud DB; schema version bumped if needed
- [ ] Docs updated if behavior, architecture or commands changed

### Decision records
Record decisions that are expensive to reverse (sync engine, UI framework, data model, naming, pricing) as short ADRs in [`docs/decisions/`](decisions/README.md) (context → decision → consequences). Seed ADRs:
1. ✅ [0001](decisions/0001-keep-dexie-cloud.md) *Keep Dexie Cloud as the sync/auth layer* (vs. alternatives). Accept vendor risk; mitigate with export (1.8) and a data layer (1.4).
2. ✅ [0002](decisions/0002-upgrade-mantine-before-redesign.md) *Upgrade Mantine before the redesign.*
3. *Durations are inferred, not timed.*

## 5.4 First week: concrete checklist

```bash
# 1. Dev database (separate from prod)
npx dexie-cloud create                 # follow prompts; creates dexie-cloud.json (git-ignored)
npx dexie-cloud whitelist http://localhost:5173
cp .env.example .env.local             # set VITE_DEXIE_CLOUD_URL to the new DB

# 2. Backup prod (log into the prod DB with the CLI first)
npx dexie-cloud export ~/sup-backup-$(date +%F).json

# 3. Verify this pass end-to-end
npm ci && npm run check && npm run dev # then walk docs/smoke-test.md

# 4. Ship
npm run deploy
```

Then: `bd ready` → claim **1.1**.
