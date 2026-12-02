# 4. Business: is there a business here, and what should we do about it?

> Lens: **CEO**. Priority #4: the business case follows product validation, not the other way around.

---

## 4.1 What we actually own

| Asset | Value |
|---|---|
| A working local-first web app (~1.6k LOC) with multi-device sync | Low on its own; cheap to reproduce |
| **The "Sup" concept**: a check-in log linked to tasks | The only differentiated asset. Unproven. |
| A name and a domain-ish URL (`nathanleiby.github.io/sup`) | Personal. "Sup" is hard to trademark or search. |
| Users | One (the author), dormant since 2023 |
| Revenue / costs | $0 revenue. Hosting free (GH Pages). Dexie Cloud on its free tier, presumably; **verify current plan and limits**. |

**Bottom line:** today this is a **personal tool and a portfolio piece**, not a business. That's fine. The question is whether to spend effort finding out if it *could* be one.

## 4.2 Market map

| Category | Examples | What they do well | Gap Sup could fill |
|---|---|---|---|
| Todo / task managers | Todoist, Things, TickTick, Apple Reminders | Capture, organization, mobile | No sense of *what you actually did* or *when* |
| Daily planners | Sunsama, Akiflow, Motion | Time-blocking, calendar | Heavy, pricey, planning-oriented rather than logging-oriented |
| Time trackers | Toggl, Clockify, Harvest, RescueTime/Rize (automatic) | Billable hours, reports | Timers are friction; automatic trackers feel like surveillance |
| Async standup tools (team) | Geekbot, Range, Status Hero, Slack workflows | Team rituals in Slack | You still have to *write* the update from memory |
| Work logs / brag docs | Plain notes, Obsidian daily notes, "did" CLIs | Flexible, private | No structure, no link to tasks, no summaries |

**Positioning hypothesis:** *"The personal work log that writes your standup."* Lighter than a time tracker, more structured than a notes file, private by default, and it turns into useful output (standups, weekly updates, reviews).

## 4.3 Strategic options

| Option | Description | Investment | Upside | Risk |
|---|---|---|---|---|
| **A. Personal tool** | Make it great for the author. Open source it. | Evenings | Daily productivity; portfolio; learning local-first | None |
| **B. Niche indie product** | "Work log → standup/weekly update" for ICs. Freemium with a paid sync/AI tier. | Part-time for 3–6 months | Small recurring revenue (indie SaaS scale) | Crowded adjacent markets; distribution is the hard part |
| **C. Team async-standup product** | Each person's Sups roll up into a team feed and Slack digest | Full-time and fundraising-scale | Larger B2B market | Competes with entrenched tools; needs backend, permissions, admin, security reviews |

### Recommendation
**Do A now, structured as a cheap test of B. Don't touch C.**

- Phases 0–2 of the [roadmap](05-roadmap.md) are needed for A anyway, and they're also exactly what B's MVP needs (fast capture plus standup output).
- Gate any B work on evidence from dogfooding and 5–10 peers (see the metrics in [01-product §1.8](01-product.md#18-how-well-know-its-working)).
- C becomes thinkable only if B shows organic pull ("can my team see these?" asked unprompted, more than once).

## 4.4 If we pursue B: a lightweight business model sketch

| Element | Hypothesis |
|---|---|
| Customer | ICs who do standups or weekly updates (engineers first) |
| Value prop | "Never write a standup from memory again." Capture in 2s; get a summary in one click. |
| Channels | Dev Twitter/Bluesky/Mastodon, Hacker News "Show HN", r/productivity, an open-source repo, a personal blog post about local-first |
| Pricing (to test) | Free: local-only, unlimited. **Paid:** multi-device sync + AI summaries + export integrations. Validate willingness to pay with a waitlist before building billing. |
| Cost drivers | Dexie Cloud per-user/per-DB pricing (**check before inviting users**), LLM API costs if we host AI (avoid by bring-your-own-key first) |
| Moat | Weak by nature. Speed of capture plus quality of output plus privacy brand. Accept that. |

## 4.5 Risks and obligations once others use it

These don't matter for A, but they **do** matter the moment someone else's data is in the system:

1. **Data custody and privacy.** Users' work notes live in Dexie Cloud. Need a privacy policy, a data-export path (backlog P9), and account deletion.
2. **Vendor dependence.** Sync, auth and storage all sit with one small vendor. Mitigation: JSON export/import, and keep the data layer behind our own functions (tech debt T7) so a swap (e.g. to another sync engine) is contained.
3. **Name.** "Sup" is generic and collides with many things. Fine for A. Revisit naming before any public launch.
4. **Support burden.** One maintainer. Keep scope tight; say no to team features.
5. **Security.** No custom backend means a small attack surface. Keep it that way, and don't add a server until there's revenue to justify maintaining one.

## 4.6 CEO operating cadence

- **Monthly (30 min):** review the [roadmap](05-roadmap.md) phase status and product metrics. Decide: continue, adjust, or stop.
- **Decision gates:**
  - **Gate 1 (end of Phase 2):** is the author using it daily (≥ 3 Sups/day for 4 weeks)? If no, stop at A, maintain lightly, done.
  - **Gate 2 (after peer test):** do ≥ 3 of 5–10 peers keep using it for 4 weeks, and would ≥ 2 pay? If yes, open a waitlist and plan B. If no, remain A.
- **Budget:** cap spend at the cost of Dexie Cloud plus a domain until Gate 2 passes.
