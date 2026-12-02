# Architecture Decision Records

Short records of decisions that are expensive to reverse (sync engine, UI
framework, data model, naming, pricing). One file per decision:
`NNNN-kebab-title.md`, with **Context → Decision → Consequences**.

Statuses: `Proposed`, `Accepted`, `Superseded by NNNN`. Don't rewrite an
accepted ADR when the decision changes; add a new one that supersedes it.

| # | Decision | Status |
|---|---|---|
| [0001](0001-keep-dexie-cloud.md) | Keep Dexie Cloud as the sync/auth layer | Accepted |
| [0002](0002-upgrade-mantine-before-redesign.md) | Upgrade Mantine before the design overhaul | Accepted |
