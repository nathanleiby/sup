# 1. Product: what we inherited and where it should go

> Lens: **CPO**. Priority #1. Read this first.
> Status as of 2026-12-01. Built Jan–May 2023 by one developer; dormant since Sep 2023.

---

## 1.1 What Sup is, in one paragraph

Sup is a **personal, local-first web app that combines a todo list with a "what am I doing right now?" log**. You keep todos as usual. Separately, whenever you start on something, you post a **Sup**: a short, timestamped status ("Working on "quarterly report"") that can be linked to a todo. Over time the Sups form a **work timeline**, both per day and per todo. **Focus mode** puts your latest Sup full-screen as a reminder of what you committed to. Data lives in the browser (IndexedDB) and syncs across devices through Dexie Cloud. Login is email plus a one-time code.

The name is the thesis: *"sup?"*, as in *what's up / what are you doing*. The product's soul is the **check-in**, not the todo list.

## 1.2 Domain model (the nouns)

```mermaid
erDiagram
    TODO ||--o{ SUP : "has history of"
    TODO {
        string id PK "Dexie Cloud @id"
        date created_at
        string summary "min 3 chars"
        string notes
        string_list tags "free-form; color derived from name"
        bool isComplete
        bool isStarred
        date dueDate "optional"
    }
    SUP {
        string id PK "Dexie Cloud @id"
        date timestamp "set on create; not editable"
        string summary "min 3 chars"
        string notes
        string todo_id FK "optional"
    }
```

| Concept | What it means to the user | Where it lives |
|---|---|---|
| **Todo** | A thing to do. Tags, star, due date, done/not done. | `/todos`, `src/Todos/` |
| **Sup** | "Here's what I'm doing now." A timestamped check-in, optionally about a todo. | `/sups`, `src/Sups/` |
| **Timeline** | All Sups grouped by day: a work log / diary. | `/timeline`, `src/DailyTimeline.tsx` |
| **Todo history** | The Sups linked to one todo: how the work went over time. | Bottom of `/todos/:id` |
| **Focus** | Your most recent Sup, full-screen. "Stay on this." | Header button, `src/Sups/FocusSupButton.tsx` |
| **Tag** | A label on a todo. Color comes from hashing the name, so no setup is needed. | `src/Todos/tagColor.ts` |
| **Spotlight** | ⌘K / ⌘P / `/` command palette (navigation only today). | `src/Root.tsx` |

## 1.3 Feature inventory (what actually works)

| Area | Feature | State | Notes |
|---|---|---|---|
| Todos | Create / edit (summary, notes, tags, due date, star) | ✅ | Full-page form. Summary ≥ 3 chars. |
| | List with sort, tag filter (AND), hide completed | ✅ | Click a tag badge to toggle it in the filter. |
| | Toggle complete / star from the list | ✅ *(star was broken; fixed)* | |
| | Delete | ❌ **missing** | No way to delete a todo, ever. |
| | View single todo + its Sup history | ✅ | Rendered as *disabled form fields*. |
| | Tag autocomplete / create tag inline | ⚠️ | Only suggests tags from the **100 most recent** todos. |
| Sups | Create (optionally prefilled from a todo) | ✅ | "Add Sup (+)" on a todo pre-fills `Working on "…"`. |
| | Edit | ✅ | Timestamp is **not** editable, so you can't backfill. |
| | Delete | ❌ **missing** | |
| | Link to a todo | ⚠️ | The picker only shows the **100 most recent** todos. |
| | List (table) | ✅ | Shows raw ids. |
| Timeline | Daily grouped log | ✅ | Loads all Sups. Shows raw ids. |
| Focus | Latest Sup full-screen | ✅ | Read-only. Can't post a new Sup from it. |
| Sync | Multi-device via Dexie Cloud, offline-first | ✅ | Requires login on first load. |
| | Sync status + "force sync" button | ✅ *(wasn't reactive; fixed)* | Raw phase string like `in-sync`. |
| Settings | Dark mode toggle | ✅ | Only setting. |
| Search | Spotlight | ⚠️ | Says "Search…" but only has 4 nav actions. No content search. |
| Data | Export / import / backup | ❌ | Lock-in to Dexie Cloud. |
| Platform | Mobile layout | ❌ | Header overflows; hamburger is a no-op. |
| | PWA install | ⚠️ | A `manifest.json` exists but isn't linked from `index.html`. |

## 1.4 Core user journeys (as built)

```mermaid
journey
    title A day with Sup (as built today)
    section Morning
      Open app, wait for login/sync: 3: User
      Scan todo list, filter by tag: 4: User
      Open a todo, click "Add Sup (+)": 4: User
      Fill form, submit, land on Sup view: 2: User
    section During work
      Click Focus to see current Sup: 4: User
      Switch task: navigate to new todo, add Sup: 2: User
      Mark todo complete from list: 4: User
    section End of day
      Open Timeline to review the day: 4: User
      Want to share/standup: no export: 1: User
      Mis-typed a todo: cannot delete: 1: User
```

**Main friction:** posting a Sup, the core action, takes about 4 clicks plus a page navigation, and drops you onto a read-only "View Sup" page afterwards. The thing the app is named after is its most expensive interaction.

## 1.5 Honest assessment

**What's genuinely good**
1. **The Sup concept.** A lightweight "declare what you're doing" log linked to tasks is a real, under-served idea. Todo apps track *what's left*. Time trackers track *how long* (with heavy timers). Sup tracks *what you said you'd do, and when*, which is the raw material for standups, weekly reviews, brag docs, and focus.
2. **Local-first, multi-device sync** with almost no backend code. Rare for a side project, and the right call for a personal-data tool.
3. **Command palette, tag colors without setup, dark mode.** Good instincts toward a keyboard-driven power-user tool.

**What's weak**
1. **Positioning is unclear in the product itself.** It lands on `/todos`, a generic todo table, so the Sup idea is hidden. The README calls it "todos, time-tracking, etc." but there is no time tracking (no durations), only timestamps.
2. **Table-stakes gaps.** No delete, no content search, no export, no mobile. A user hits these within a day.
3. **The core loop is too slow.** Posting a Sup should be a 2-second, keyboard-only action from anywhere.
4. **Sups don't pay off.** You put data in, but the app gives little back: no summaries, no "what did I do this week," no durations, no standup text.
5. **Read views are forms.** Viewing a todo or Sup shows greyed-out inputs. It reads as "broken edit page."
6. **No users beyond the author, and no feedback loop.** No analytics (fine for privacy) and no qualitative channel.

## 1.6 Product thesis going forward

> **Sup is the fastest way to answer "what are you working on?" for yourself now, and for others later.**
>
> Capture is instant (one keystroke, one line). The app turns your stream of Sups into useful output: today's timeline, time spent per todo, and a ready-to-paste standup or weekly summary.

Why this thesis:
- It builds on the one differentiated asset (the Sup log) instead of competing head-on with Todoist, Things, or TickTick on todo features.
- It has a clear **"aha" moment**: at standup time, you paste a summary you didn't have to write.
- It stays local-first and private, and it's buildable by one person.
- It leaves a door open (see [04-business.md](04-business.md)) to a team product (async standups) **without** committing to one now.

### Target user (initial)
**Individual contributors in knowledge work (engineers, designers, PMs) who do daily standups or weekly updates** and juggle several threads. Starting with the author (dogfooding), then ~5–10 peers.

### Jobs to be done
1. *When I switch tasks,* I want to note what I'm doing in one line *so that I stay focused and leave a trail.*
2. *When standup comes,* I want "yesterday / today" written for me *so that I don't reconstruct my day from memory.*
3. *When I look at a todo,* I want to see its history *so that I can pick it back up with context.*
4. *At week's end,* I want to see where my time went *so that I can adjust priorities (and write my update or brag doc).*

### Non-goals (for now)
- Team or collaboration features, sharing, comments.
- Calendar integration, recurring tasks, subtasks, projects/hierarchies.
- Precise stopwatch time tracking. Durations are **inferred** from consecutive Sups ("a Sup lasts until the next Sup").
- Native mobile apps (a responsive PWA first).

## 1.7 Prioritized product backlog

Effort: S ≤ ½ day, M ≈ 1–2 days, L ≈ 1 week (one person, evenings).

| # | Item | Why | Effort | Phase |
|---|---|---|---|---|
| P1 | **Delete todos and sups** (with undo toast) | Table stakes; data hygiene | S | 1 |
| P2 | **Quick Sup**: global hotkey (`s`) opens a one-line input from anywhere, with optional todo picker; Enter saves; stay on the current page | Makes the core loop ~2s | M | 1 |
| P3 | **Real read views** for Todo and Sup (text, not disabled inputs), with inline edit | Comprehension; feels finished | M | 1 |
| P4 | **Land on "Today"**: current Sup (focus) + today's timeline + starred/due todos | Puts the thesis on the home screen | M | 2 |
| P5 | **Inferred durations**: time between Sups, shown per Sup, per todo, and per day | "Where did my time go?" | M | 2 |
| P6 | **Standup / summary export**: "Yesterday / Today" markdown from Sups, copy button | The "aha" payoff | M | 2 |
| P7 | **Content search** in Spotlight (todos + sups) | Retrieval at scale | S | 2 |
| P8 | **Editable Sup timestamp** (backfill "I started this at 9:30") | Accurate logs | S | 2 |
| P9 | **Export / import JSON** | Trust and anti-lock-in | S | 1 |
| P10 | Remove the 100-todo cap in tag and related-todo pickers | Correctness for heavy users | S | 1 |
| P11 | Mobile-responsive layout + installable PWA | Capture on the go | M | 3 |
| P12 | Gentle check-in nudge ("Still on X?" after N minutes, opt-in notification) | Habit formation | M | 3 |
| P13 | Weekly review page (time per tag/todo, completed todos, Sup count) | Reflection | M | 3 |
| P14 | Optional AI summary of the week's Sups (bring-your-own key, client-side) | Higher-quality updates | M | 3+ |

## 1.8 How we'll know it's working

This is a personal tool first, so metrics are **self-observed**: no third-party analytics. Optionally add a local-only stats page.

| Metric | Definition | Target after 4 weeks of dogfooding |
|---|---|---|
| **Sup frequency** | Sups posted per working day | ≥ 5 (habit is forming) |
| **Capture latency** | Time from intent to Sup saved | ≤ 3 s via Quick Sup |
| **Payoff usage** | Days the standup/summary export was used | ≥ 3 / week |
| **Linkage** | % of Sups linked to a todo | ≥ 50% (todo history is meaningful) |
| **Retention (peers)** | Of 5–10 invited peers, still posting Sups in week 4 | ≥ 3 |

**Kill / pivot signal:** if after 4 weeks of P1–P6 the author isn't posting ≥ 3 Sups per day, the check-in thesis is wrong for this user. Stop investing, or narrow Sup to "standup generator only."

## 1.9 Open product questions
1. Should a Sup be able to link to **multiple** todos, or zero todos with a free-text "project"?
2. Is "Sup" a good user-facing noun? Alternatives: *check-in*, *status*, *now*. Recommendation: keep "Sup" as the brand and use "Post a sup / What's up?" as the verb.
3. Are todos even necessary long-term, or is Sup a log that *references* todos living elsewhere (Linear, GitHub, Todoist)? This is the biggest strategic fork. Revisit after Phase 2 dogfooding.
