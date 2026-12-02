# 2. Design: UI/UX audit and direction

> Lens: **CDO**. Priority #2.
> Companion to [01-product.md](01-product.md). Product decisions there drive design priorities here.

---

## 2.1 What the UI is built from

- **Component library:** [Mantine v6](https://v6.mantine.dev) (Emotion CSS-in-JS), almost entirely with default theme settings. The only theme customization is `colorScheme`.
- **Icons:** Tabler (`@tabler/icons-react`). Logo = `IconRipple` (wave) + the word "Sup" in `pink.4`.
- **Tables:** two different libraries. `mantine-datatable` (Sups) and `mantine-react-table` (Todos) have different looks and behaviors.
- **Command palette:** `@mantine/spotlight` (⌘K / ⌘P / `/`).
- **Dark mode:** toggled in Settings and persisted to `localStorage`. The default follows the OS preference.
- **Typography:** system font stack (`src/index.css`). Page titles are ad-hoc `<Text size={36}>`, not `<Title>`.
- **Color tokens:** none of our own. Tag colors come from a hash of the tag name into 6 hues × 5 shades (`src/Todos/tagColor.ts`).

## 2.2 Information architecture

```mermaid
flowchart TD
    Login[["Dexie Cloud login dialog<br/>(email + OTP, not our UI)"]] --> Root
    Root["/ → redirects to /todos"] --> Todos
    subgraph Header["Header (every page)"]
        Logo["≈ Sup (home)"]; Phase["sync phase text"]; Tabs["Tabs: Sups · Todos · Timeline · Settings"]; Focus["Focus button"]; Sync["Sync button"]; User["User = name"]
    end
    Todos["/todos<br/>filterable table"] --> TodoView["/todos/:id<br/>disabled form + Sup history"]
    Todos --> TodoNew["/todos/create"]
    TodoView --> TodoEdit["/todos/:id/edit"]
    TodoView -- "Add Sup (+)" --> SupNew
    Sups["/sups<br/>table"] --> SupView["/sups/:id<br/>disabled form"]
    Sups --> SupNew["/sups/create"]
    SupView --> SupEdit["/sups/:id/edit"]
    Timeline["/timeline<br/>Sups grouped by day"] --> SupView
    Settings["/settings<br/>dark mode"]
    Focus -.-> FocusModal["Full-screen modal<br/>latest Sup (read-only)"]
```

**IA problems**
1. **The home screen is a todo table.** The product's core (Sups, "now") sits on secondary tabs.
2. **Sups and Timeline are two views of the same data** but are separate peers, with Todos between them.
3. **Settings is a top-level tab** for a single toggle. It should be a menu item or icon.
4. **Each create/edit is a full page.** After saving you land on a read-only "View" page, an extra dead-end step.

## 2.3 Screen-by-screen audit

Severity: 🔴 blocks or confuses · 🟠 friction · 🟡 polish.

### Global / header
| Issue | Sev | Recommendation |
|---|---|---|
| Header holds logo, raw sync phase (`in-sync`, `pushing`…), 4 tabs, Focus, Sync, and "User = name" in one row. It overflows below ~1000 px. | 🔴 | Logo · primary nav · ⌘K hint on the left. A sync status *icon* plus an avatar menu (user, settings, sign out, force sync) on the right. |
| Hamburger on mobile toggles nothing (no navbar exists). | 🔴 | Use bottom tabs on mobile or a real `Navbar`. |
| No active-tab highlight *(fixed in this pass)* | 🟠 | Done: derived from the URL. |
| "User = Nathan" debug-style label | 🟡 | Avatar with initials and a menu. |
| A "Sync" button shown to users | 🟡 | Sync is automatic. Hide the button behind the status icon (click to force). |

### Todos list (`/todos`)
| Issue | Sev | Recommendation |
|---|---|---|
| "Is Complete" and "Is Starred" columns use verbose headers and take width | 🟠 | A leading checkbox column with no header, and a star icon at the end of the row. |
| Notes column shows full notes inline | 🟠 | Truncate to one line or show on hover. Notes belong on the detail view. |
| Due date shown as `2023-05-01 (3 years ago)` | 🟠 | Relative and colored: "Today" / "Tomorrow" / "Overdue 3d" in red. |
| No quick-add. "Add Todo (+)" navigates away. | 🔴 | An inline "Add a todo…" row at the top. Enter saves; `#tag` syntax adds tags. |
| Tag badges are clickable filters with no affordance | 🟡 | Pointer cursor *(added)* plus a tooltip "Filter by tag". |
| Different table component than Sups | 🟡 | Standardize on one. |

### Todo detail (`/todos/:id`) and Sup detail (`/sups/:id`)
| Issue | Sev | Recommendation |
|---|---|---|
| Rendered as **disabled form inputs**. Reads as broken or locked. | 🔴 | A typographic read view: title, metadata chips, notes as text (later markdown), with click-to-edit. |
| `Edit` and `Add Sup (+)` are `<button>` inside `<a>` (invalid nesting; double focus stops) | 🟠 | `Button component={Link}`. |
| Raw Dexie ids shown (e.g. "Todo ID" field, id columns, timeline links) | 🟠 | Never show ids. Link the summary text instead. |
| "View Todo" / "View Sup" headings add nothing | 🟡 | Use the item's summary as the H1. Breadcrumb above it. |
| Sup history uses a `GitBranch` icon and `active={1}` (2nd item highlighted arbitrarily) | 🟡 | Highlight the latest item (or none). Use a dot or clock icon. |

### Create/Edit forms
| Issue | Sev | Recommendation |
|---|---|---|
| Full-page forms for one-line entities | 🔴 | A modal or drawer for Todo. A **one-line Quick Sup bar** for Sup (see product P2). |
| "Related Todo" select lists only the 100 most recent todos | 🟠 | Async search over all todos. |
| Validation: "Summary must be at least 3 characters" | 🟡 | Require ≥ 1 non-space character. 3 is arbitrary. |
| Due-date "today" dot showed on the same day of every month *(fixed)* | 🟡 | Done. |

### Timeline (`/timeline`)
| Issue | Sev | Recommendation |
|---|---|---|
| Day headings were `01-12-2026` *(changed to `Tue, Dec 1, 2026`)* | 🟡 | Further: "Today", "Yesterday", then dates. |
| No times on the axis. Relative strings like "last Tuesday at 3:12 PM" inside a dated group are redundant. | 🟠 | Show `09:30` on the left and inferred duration (`1h 15m`) on the right. |
| Raw id link per item | 🟠 | Link the summary. |
| Loads everything; unbounded scroll | 🟡 | Load by week, with infinite scroll. |

### Focus mode
| Issue | Sev | Recommendation |
|---|---|---|
| A full-screen modal showing disabled inputs of the latest Sup | 🟠 | A big calm typographic card: "You're on: **X**", time elapsed, linked todo. Actions: **Done**, **Switch** (opens Quick Sup), **Break**. |

### Auth
| Issue | Sev | Recommendation |
|---|---|---|
| Unstyled Dexie Cloud default dialog before anything renders | 🟠 | Dexie Cloud supports custom login UI (`db.cloud.userInteraction`). Build a branded screen with one sentence explaining what Sup is. |
| An unused Mantine template login page ("Welcome back to Mantine!") with a fake password form at `/login` *(removed)* | 🔴 | Done. |

### Mobile
Not designed for it. The header breaks, the burger does nothing, and tables overflow. **Recommendation:** after the IA rework, design mobile-first for the Quick Sup and Today screens only. Todos can be a simple list on mobile.

### Accessibility quick scan
- Buttons nested in links (invalid; see above).
- Tag color is the only differentiator in swatches. Fine, since the text label is always present.
- Several color pairs (e.g. `lime.5` badge with white text) likely fail WCAG AA contrast. Clamp tag shades to ones that pass with white text, or use light badge variants.
- Focus traps on forms (good). Spotlight is keyboard accessible (good).
- No `<main>` landmark or page `<h1>` on several pages.

## 2.4 Design principles (proposed)

1. **Capture in one line.** Any create action starts as a single text input. Details are optional and come after.
2. **Now first.** The first thing you see answers "what am I doing?", then "what's next?".
3. **Show, don't form.** Read views are typography. Forms appear only while editing.
4. **Calm by default.** Minimal chrome, muted palette, one accent color. Status shows as icons, not words.
5. **Keyboard is first-class.** Every primary action has a shortcut and appears in ⌘K.
6. **No ids, no jargon.** Users never see `sup0Qx…` or `in-sync`.

## 2.5 Proposed IA (target)

```mermaid
flowchart LR
    subgraph Nav["Primary nav"]
        Today["🌊 Today (home)"]
        Log["📜 Log<br/>(timeline + table toggle)"]
        TodosT["☑️ Todos"]
        Review["📊 Review<br/>(week, standup export)"]
    end
    QS(["Quick Sup bar<br/>hotkey: s · always available"]) --- Today
    Today --> NowCard["Now card<br/>(current Sup, elapsed, Done/Switch)"]
    Today --> TodayLog["Today's Sups w/ durations"]
    Today --> Up["Starred / due-soon todos"]
    Avatar["Avatar menu: settings · sync · export · sign out"]
```

**Today screen (wireframe)**

```
┌───────────────────────────────────────────────────────────────┐
│ ≈ Sup    Today  Log  Todos  Review           ⌘K   ● synced  (N)│
├───────────────────────────────────────────────────────────────┤
│  ┌─ What's up? ─────────────────────────────────────────────┐ │
│  │ Working on Q4 planning doc  #planning  → [Q4 plan ▾] ⏎   │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                               │
│  NOW  ·  Q4 planning doc                         42m  [Done]  │
│                                                               │
│  TODAY                                     Copy standup ⧉     │
│  09:05  Triage inbox                                   25m    │
│  09:30  Review PR #812  → Ship auth fix                1h 10m │
│  10:40  Q4 planning doc → Q4 plan                      42m ◀  │
│                                                               │
│  UP NEXT                                                      │
│  ★ Ship auth fix                             due today        │
│  ★ Write team update                         due Fri          │
└───────────────────────────────────────────────────────────────┘
```

## 2.6 Visual design direction

- **Brand:** keep the wave (*ripple → "what's up"*). Pick **one accent** (current pink or a calmer teal) and define it in the Mantine theme as `primaryColor`, rather than hard-coding `pink.4`.
- **Tokens:** set `primaryColor`, `defaultRadius`, `fontFamily` (e.g. Inter), a heading scale, and spacing in one `theme.ts`. Ban ad-hoc `size={36}`.
- **Density:** Todos stays dense (it's a work surface). Today and Focus get generous whitespace.
- **Tag colors:** keep hashing (zero setup), but use Mantine's `light` badge variant for contrast. Later, allow a per-tag override stored in a small `tags` table.
- **Empty states:** every list needs one sentence and one action (e.g. "No sups yet. Press **S** to post your first.").

## 2.7 Design process going forward

1. **Before building any P-item from the product backlog,** sketch it (ASCII in the PR, or Excalidraw/Figma) and attach it to the issue.
2. **Design QA in every UI PR:** light and dark screenshots, plus a 375 px-wide screenshot once mobile is in scope.
3. **Upgrade Mantine first** (see [03-architecture.md](03-architecture.md) §3.7). Mantine 7+ replaces Emotion with CSS modules and changes many props, so investing in v6 styling is throwaway work.
4. Keep a small **`docs/design/`** folder of decisions (accent color, type scale, shortcuts table) as they're made.
