# 0002. Upgrade Mantine before the design overhaul

- **Status:** Accepted
- **Date:** 2026-12-01
- **Tracking:** sup-dqz.12

## Context

The UI is built on [Mantine v6](https://v6.mantine.dev), which styles
components with Emotion (CSS-in-JS, `createStyles`, `sx`). Mantine 7
replaced Emotion with CSS modules and renamed or removed many props
(`createStyles`, `sx`, `position` on `Group`, `icon` on inputs, and more).
Current Mantine is several majors ahead ([03-architecture.md](../03-architecture.md)
§3.7, tech debt T3).

The design review ([02-design.md](../02-design.md)) calls for a theme
(accent color, radius, font, type scale), new read views, and replacing
two table libraries with one. All of that is styling work.

## Decision

Do the Mantine upgrade (roadmap 1.5) **before** any design overhaul, and
make the theme tokens part of the same change. Until then, limit v6 UI
work to bug fixes and small, behavior-level changes (like the Todos filter
bar) that won't need restyling.

## Consequences

- Styling work isn't done twice: anything built on v6's Emotion APIs would be
  thrown away by the upgrade.
- The upgrade is cheapest now. At ~1.6k LOC, about 15 files are touched; it
  only gets more expensive as UI grows.
- Visible design improvements wait until the upgrade lands, which delays the
  most user-visible part of Phase 1.
- Table consolidation (T4) happens during the upgrade, since both table libs
  have Mantine-version-specific releases.
- `mantine-react-table` and `mantine-datatable` must have releases that
  support the target Mantine version; check before starting.
