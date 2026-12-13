# SkillTrack Mini — Architecture

_Last updated: 2026-12-13 — Version 1.0.0 (Step 3 complete, not yet deployed)_

## 1. Overview

SkillTrack Mini Version 1 is a **frontend-only** web application:
plain HTML, CSS and JavaScript running entirely in the user's browser.
There is **no backend server and no database**. All data is stored in the
browser's **localStorage**.

| Layer | Version 1 | Version 2 (planned) |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | React + Vite |
| Backend | none | Node.js + Express (REST API) |
| Database | browser localStorage | MongoDB Atlas (via Mongoose) |
| Hosting | Vercel (static files) — Step 4 | Vercel (frontend) + Render (backend) |

## 2. Local development

```mermaid
flowchart LR
  subgraph Laptop["Windows laptop"]
    VSCode["VS Code<br/>edits the files"] --> Files["D:/meghana/skilltrack-mini<br/>index.html, css/, js/"]
    Files --> LiveServer["Live Server<br/>http://127.0.0.1:5500"]
    LiveServer --> Browser["Browser<br/>runs HTML, CSS, JS"]
    Browser <--> LS[("localStorage<br/>origin: 127.0.0.1:5500")]
  end
```

## 3. Files and how they connect

```mermaid
flowchart TD
  HTML["index.html<br/>page structure"] -->|link| CSS["css/style.css<br/>appearance, responsive layout"]
  HTML -->|script 1| ST["js/storage.js<br/>data rules, load/save,<br/>migrations, backups"]
  HTML -->|script 2| APP["js/app.js<br/>validation, logic,<br/>rendering, events"]
  APP -->|calls| ST
  ST <-->|getItem / setItem| LS[("localStorage")]
```

| File | Responsibility |
|---|---|
| `index.html` | Structure of every section; loads CSS, then storage.js, then app.js |
| `css/style.css` | Mobile-first responsive styling (breakpoints 600px and 900px) |
| `js/storage.js` | Data format rules, `loadAppData`, `saveAppData`, migrations, record checks, backup files |
| `js/app.js` | Validation, add/edit/delete logic, progress maths, scheduling helpers, rendering, event handling |

`storage.js` must load first: `app.js` calls `loadAppData()` on its first line
and uses the shared rules (`DAYS_OF_WEEK`, `TIME_PATTERN`, ...).

## 4. How a user action flows through the app

```mermaid
sequenceDiagram
  actor User
  participant UI as Page (DOM)
  participant App as app.js
  participant Store as storage.js
  participant LS as localStorage
  User->>UI: click / type / submit
  UI->>App: event (submit, click, change, input)
  App->>App: validate input
  App->>App: change appData
  App->>Store: saveAppData(appData)
  Store->>LS: setItem("skilltrack-mini:data", JSON)
  App->>UI: render() redraws everything from appData
```

**Rules**
- `appData` is the **single source of truth**. The screen is only a picture of it.
- App-data change → `commitChanges()` (save + render).
- UI-state change (edit mode, Today view) → `render()` only. UI state is never saved.
- Event delegation: one listener on `#skill-list` and one on `#timetable-body`
  handle elements that are re-created on every render.
- User text is always inserted with `textContent` (never `innerHTML`) → XSS-safe.

## 5. Loading data safely

```mermaid
flowchart TD
  A["Page opens"] --> B{"localStorage<br/>available?"}
  B -- No --> U["Empty data +<br/>'unavailable' warning"]
  B -- Yes --> C{"Saved data<br/>exists?"}
  C -- No --> E["Empty data<br/>(first visit)"]
  C -- Yes --> D{"Valid JSON and<br/>SkillTrack shape?"}
  D -- No --> X["Back up raw text, start empty,<br/>'corrupted' warning"]
  D -- Yes --> M{"schemaVersion newer<br/>than this app?"}
  M -- Yes --> N["Back up raw text, start empty,<br/>'newer-version' warning"]
  M -- No --> G["Run migrations, then<br/>check every record"]
  G --> H{"Any damaged<br/>records?"}
  H -- No --> OK["Load data"]
  H -- Yes --> R["Back up original, save cleaned data,<br/>'repaired' warning"]
```

Data-safety principles (Rule 7):
1. Never overwrite data that could not be read — **back it up first**.
2. Skip only the damaged records, keep everything else.
3. Never let an older app version overwrite data from a newer version.
4. Restore makes a **safety copy** of current data first; if that fails, nothing is replaced.

## 6. Data model (schemaVersion 1)

Stored as JSON under the localStorage key `skilltrack-mini:data`.

```js
appData = {
  schemaVersion: 1,
  skills: [
    {
      id: "skill-<uuid>",
      name: "Python & DSA",
      isCustom: false,
      createdAt: "2026-12-13T08:00:00.000Z",
      topics: [
        { id: "topic-<uuid>", title: "Arrays", completed: true, createdAt: "…" }
      ]
    }
  ],
  sessions: [
    {
      id: "session-<uuid>",
      skillId: "skill-<uuid>",      // reference → skills[].id (one skill, many sessions)
      day: "Tuesday",                // weekly slot, Monday–Sunday
      startTime: "18:00",            // "HH:MM", 24-hour
      durationMinutes: 60,           // 15–480, multiples of 15, must end by midnight
      deadline: "2026-12-28",        // "YYYY-MM-DD" (repeat until) or null
      completed: false,              // reset weekly with "Start a new week"
      createdAt: "…"
    }
  ]
}
```

### Design decisions
| Decision | Reason |
|---|---|
| Unique ids on every record | Rename-safe references; duplicate-free import into MongoDB in Version 2 |
| Sessions reference `skillId`, not the name | Renaming a skill never breaks sessions |
| Cascade delete (skill → topics + sessions) | No orphan sessions; the confirmation shows the counts |
| Dates as strings (ISO / "YYYY-MM-DD") | JSON-safe; string comparison works; no UTC-shift bugs |
| "Today" computed from **local** date parts | `toISOString()` is UTC → the wrong day in India before 5:30 AM |
| Progress = completed topics ÷ all topics, rounded **down** | Honest overall %, and 100% only when truly finished |
| `schemaVersion` + `MIGRATIONS` | Old data upgrades automatically when the format changes |
| One key holds all data | Skills, topics and sessions are always saved together, consistently |

## 7. Backup files

**Download backup** creates `skilltrack-backup-YYYY-MM-DD.json`:

```json
{
  "app": "SkillTrack Mini",
  "exportedAt": "2026-12-13T10:00:00.000Z",
  "schemaVersion": 1,
  "data": { "schemaVersion": 1, "skills": [], "sessions": [] }
}
```

**Restore** reads the file (`async` / `await`), runs the same checks as loading,
asks for confirmation, saves a `backup:before-restore` copy, then replaces the data.

Backup keys inside localStorage: `skilltrack-mini:data:backup:<reason>:<timestamp>`
(reasons: `corrupted`, `newer-version`, `repaired`, `before-restore`).
Identical backups are not duplicated.

## 8. localStorage limitations

| Limitation | Effect in Version 1 | Solved by |
|---|---|---|
| One browser on one device | No sync between laptop and phone | Version 2: accounts + MongoDB Atlas |
| Separate storage per **origin** (protocol + host + port) | `127.0.0.1:5500`, `localhost:5500` and the deployed URL each have their own data | Backup → restore moves data; Version 2 cloud |
| Cleared by "Clear browsing data" / private windows | Data loss unless a backup file exists | Version 2 cloud |
| About 5 MB per origin, strings only | Fine for SkillTrack's small text data | — |
| Readable by anyone using that browser | Never store passwords or secrets | Version 2 authentication |
| Older app versions can't read newer formats | Detected, backed up, never overwritten | Migrations in Version 2 |

## 9. Planned changes for Version 2 (summary)
- Rebuild the frontend in React (components, state, hooks) on a `feature/version-2` branch.
- Automatic, rule-based timetable generation (greedy, priority and deadline aware).
- Express REST API + MongoDB Atlas; user accounts with hashed passwords.
- Import Version 1 localStorage data into the cloud after sign-in and approval,
  matching by `id` to avoid duplicates; local data kept until the import succeeds.