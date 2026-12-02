# Manual smoke test

Login requires an interactive email OTP (Dexie Cloud), so the full UI isn't covered by automated tests yet (tech debt T15). Run this checklist **before every deploy that touches data, sync, auth, or routing**. It takes about 5 minutes. Use the **dev** Dexie Cloud DB (`.env.local`) unless you're verifying prod after a deploy.

Open two browsers (or one normal window and one private window) logged into the same account: **A** and **B**.

### Auth & shell
- [ ] Fresh load shows the Dexie Cloud login; email → code → app loads on `/todos`
- [ ] Header shows the sync phase reaching `in-sync`, plus your user name
- [ ] The active tab is highlighted, and it follows navigation (including `/todos/:id`)
- [ ] ⌘K opens Spotlight; "Add Todo" navigates to the form

### Todos
- [ ] Create a todo with tags (one new tag, one existing), a due date, and a star → lands on its view page
- [ ] Due date picker: the "today" dot appears on today only
- [ ] On the list: toggle **star** and **complete** inline (no console errors). They persist after reload.
- [ ] Sort by Summary (alphabetical), Due Date, Created At
- [ ] Click a tag badge → added to the filter; click again → removed. "Hide completed" works.
- [ ] Edit the todo → changes are saved

### Sups
- [ ] From a todo whose summary contains `R&D #1?`, click **Add Sup (+)** → summary prefilled intact; Related Todo preselected
- [ ] Submit → the Sup view shows the todo id; the todo's page shows the Sup in its history
- [ ] `/sups` table: the todo column links to and shows the **todo's** id
- [ ] **Focus** shows the most recent Sup
- [ ] `/timeline` groups by day with headings like `Tue, Dec 1, 2026`, newest first

### Sync
- [ ] Create a todo in **A** → it appears in **B**'s `/todos` without a reload
- [ ] Toggle complete in **B** → reflected in **A**
- [ ] Go offline in **A** (DevTools → Network → Offline), create a sup, go online → it appears in **B**

### Settings
- [ ] Dark mode toggle works and persists across reloads
