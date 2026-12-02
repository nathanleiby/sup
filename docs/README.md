# Sup: project handbook

The deep-dive from reviving the project (2026-12). Read in this order:

| # | Doc | Lens | What's inside |
|---|---|---|---|
| 1 | [Product](01-product.md) | CPO | What Sup is, domain model, feature inventory, journeys, thesis, prioritized backlog, metrics |
| 2 | [Design](02-design.md) | CDO | IA map, screen-by-screen UX audit, principles, target IA + Today wireframe, visual direction |
| 3 | [Architecture](03-architecture.md) | CTO | System context, code map, data flow and sync diagrams, toolchain, bugs fixed, tech-debt register, upgrade sequence |
| 4 | [Business](04-business.md) | CEO | What we own, market map, strategic options, decision gates |
| 5 | [Roadmap & process](05-roadmap.md) | All | Phased plan with exit criteria, working process, Definition of Done, first-week checklist |
| — | [Smoke test](smoke-test.md) | Eng | Manual pre-deploy checklist (login is interactive) |
| — | [Decisions (ADRs)](decisions/README.md) | All | Expensive-to-reverse decisions: context → decision → consequences |

## Executive summary

**What it is.** Sup is a personal, local-first todo list plus a **"what am I doing now?" check-in log** (a *Sup*). Sups form a daily timeline and a per-todo history. It's a React + Mantine SPA on GitHub Pages, with Dexie (IndexedDB) synced through Dexie Cloud. There's no backend of its own. Built Jan–May 2023; dormant since.

**What's strong.** A genuinely differentiated core idea (the check-in log). A clean, tiny codebase (~1.6k LOC). Offline-first multi-device sync for free.

**What's weak.**
- *Product:* the differentiator is buried behind a generic todo table. Posting a Sup takes ~4 clicks plus page loads. Sups give nothing back (no durations, summaries or standup output). Basic gaps: no delete, no search, no export, no mobile.
- *Design:* stock Mantine; read views are disabled forms; raw ids and debug text shown to users; a header that breaks on narrow screens.
- *Tech:* pre-release Dexie pinned loosely; dev and prod share one database; `@ts-ignore` was hiding real bugs; there were no tests or CI; dependencies are two to three majors behind (Mantine 6, Vite 4, Node 18 EOL).
- *Business:* no users beyond the author; crowded adjacent markets.

**The path forward.** Stabilize (mostly done) → modernize the stack *before* redesigning (it's cheapest now) and add table stakes → go all-in on the **Sup loop**: one-keystroke capture, a "Today" home, inferred durations, one-click standup export → measure daily use → only then consider peers and a business. See [05-roadmap.md](05-roadmap.md).

**Already done in this pass:** 10 bugs fixed, 13 `@ts-ignore`s removed, dead code and ~100 transitive packages removed, lint at 0 warnings, 13 unit tests, CI, bundle −7%, and an env var to separate the dev DB from prod. Details: [03-architecture §3.6](03-architecture.md#36-what-changed-in-this-pass).
