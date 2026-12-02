# 0001. Keep Dexie Cloud as the sync/auth layer

- **Status:** Accepted
- **Date:** 2026-12-01
- **Tracking:** sup-dqz.11

## Context

Sup has no backend. Local storage (IndexedDB via Dexie), multi-device sync,
auth (email + one-time code) and per-user access control all come from
[Dexie Cloud](https://dexie.org/cloud/). Hosting is static GitHub Pages.
See [03-architecture.md](../03-architecture.md).

This is a strength: zero servers to run, offline-first by default, and a
small (~1.6k LOC) codebase. It is also the project's biggest single
dependency: one small vendor holds sync, auth and every user's data
([04-business.md](../04-business.md), risk 2). We currently run pre-release
builds (`dexie@4.0.1-alpha`, `dexie-cloud-addon@4.0.1-beta`, tech debt T1).

Alternatives considered for a stack change:

- **Own backend** (e.g. Supabase/Postgres + a sync layer). Full control, but
  we would have to build offline sync and conflict handling, which Dexie
  Cloud already gives us. Large rewrite for no user-visible gain today.
- **Another local-first sync engine** (Replicache, ElectricSQL, Instant,
  Triplit, etc.). Comparable model, but switching costs a rewrite of the data
  layer and auth with no current pain driving it.
- **Local-only (no sync).** Simplest, but multi-device use is core to the
  product and a likely paid feature.

## Decision

Keep Dexie Cloud for storage, sync and auth. Accept the vendor risk and
contain it:

1. **Data export/import** (roadmap 1.8): users can always leave with their
   data as JSON, and we can restore into another DB or engine.
2. **Own data layer** (roadmap 1.4, tech debt T7): components call typed
   functions in `src/data/*` rather than `db.*` directly, so a future engine
   swap touches one folder, not every component.
3. **Move to stable releases** (roadmap 1.2): Dexie 4 stable, the published
   `dexie-react-hooks` package, and drop the `paths` type shim.

## Consequences

- No server to build or operate; work goes into the product instead.
- Dexie Cloud pricing and limits gate growth. Check the current plan before
  inviting users ([04-business.md](../04-business.md) cost drivers).
- Schema changes need a matching Dexie Cloud deploy and must be tested
  against a **dev** cloud DB first (sup-a74.2).
- Login UX is Dexie Cloud's built-in dialog until we invest in a custom one.
- Revisit if: Dexie Cloud pricing breaks the business model, the project
  stalls upstream, or we need server-side features (e.g. hosted AI over
  user data) that would need a backend anyway.
