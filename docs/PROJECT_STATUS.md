# SkillTrack Mini — Project Status

_Last updated: 2026-12-13_

## Current version
- Version: **1.0.0 (in development, not yet deployed)**
- Current major step: **Version 1, Step 3 — COMPLETE**
- Next major step: **Version 1, Step 4 — First public deployment**

## Project location
- Local folder: `D:\meghana\skilltrack-mini`
- Run locally: VS Code → `index.html` → **Go Live** → `http://127.0.0.1:5500/index.html`

## Roadmap progress
### Version 1.0.0 — Personal Learning Tracker
- [x] Step 1: Project setup and basic website
- [x] Step 2: Interactive learning tracker (JavaScript)
- [x] Step 3: Manual timetable and local storage
- [ ] Step 4: First public deployment (Git, GitHub, Vercel, v1.0.0)

### Version 2.0.0 — Smart Full-Stack Learning Tracker
- [ ] Step 1: Git branching and React migration
- [ ] Step 2: Automatic timetable generation
- [ ] Step 3: Backend, authentication and cloud database
- [ ] Step 4: Safe production deployment and rollback

## Step 3 substeps completed (6 of 6)
- [x] 1. localStorage basics; js/storage.js; data survives refresh; corrupted-data backup
- [x] 2. Session data model; Add session form; skill dropdown; validation (overlap, midnight, duration, deadline); cascade delete
- [x] 3. Sorting; This week / Today views; Mark done, Edit, Delete; Start a new week; deadline-before-first-weekday fix
- [x] 4. Upcoming sessions panel; In progress; deadline badges; 1-minute refresh; form alignment fix
- [x] 5. Record-by-record checks; migrations; newer-version protection; Download backup / Restore; storage size
- [x] 6. TEST_CHECKLIST.md (sections A–J), ARCHITECTURE.md, full regression run

## Environment
- OS: Windows
- Editor: Visual Studio Code (terminal: PowerShell)
- Browser: Chrome / Edge with DevTools
- Git config: name = Meghana, editor = `code --wait`, default branch = `main`
- ✏️ Git email: (write "GitHub noreply address" OR "personal Gmail")
- ✏️ GitHub username: (your username, or "not created yet")
- VS Code extensions: Live Server (Ritwick Dey); optional: Markdown Preview Mermaid Support

## Git status
- Current Git branch: **none yet**. The folder is not a Git repository.
  Git will be initialised in Version 1, Step 4.

## Deployment status
- Not deployed. Site runs locally only.
- Production URL: none yet

## Project files
| File | Purpose |
|---|---|
| `index.html` | Page structure: dashboard, skills, timetable, your data |
| `css/style.css` | Responsive styling |
| `js/storage.js` | Data rules, load/save, migrations, record checks, backup files |
| `js/app.js` | Validation, logic, scheduling helpers, rendering, events |
| `docs/ARCHITECTURE.md` | Diagrams, data model, design decisions, limitations |
| `docs/TEST_CHECKLIST.md` | Manual regression tests (A–J) |
| `docs/PROJECT_STATUS.md` | This progress record |

Data model and architecture: see `docs/ARCHITECTURE.md`.
Key rule: **change appData → commitChanges()** (save + render); UI state → render() only.

## Technologies learned
### Step 1
- How websites work; frontend / backend / database / hosting
- PowerShell basics; Git configuration
- Semantic HTML5, forms, tables, data-* attributes
- CSS: selectors, specificity, box model, variables, Flexbox, Grid, sticky, transitions, media queries
- DevTools: Elements, Console, Device Toolbar

### Step 2
- Variables, data types, operators, template literals
- Arrays, objects, functions, loops, conditionals, ternary
- DOM manipulation, events, preventDefault, event delegation
- find, filter, reduce, arrow functions
- Input validation, XSS safety, accessibility basics
- JSON stringify / parse; debugging with console.table and breakpoints

### Step 3
- localStorage (setItem / getItem / removeItem / key / length), origins, try / catch, throw
- Reusable modules of functions (storage.js vs app.js), shared global scope, script order
- Time maths (minutes since midnight), overlap formula, local date vs UTC, padStart
- Regular expressions for format checks; Array.includes, indexOf, some, slice
- Sorting with comparison functions; sorting a copy with spread [...array]
- Date objects: getDay, addDays, comparing and subtracting dates
- One-to-many references (skillId), cascade vs restrict delete
- UI state vs app data; reusing a form for add and edit
- setInterval timers; passing "now" as a parameter for testable code
- Set, object spread, destructuring, custom error codes
- Schema versions and migrations; record-by-record sanitising
- Blob + object URL downloads; File reading with async / await
- CSS: [hidden] override, aria-pressed styling, grid-column 1 / -1, align-items start

## Errors encountered and solutions
| Problem | Solution |
|---|---|
| Git already installed; editor option skipped | `git config --global core.editor "code --wait"` |
| Wanted the project on the D: drive | Created `D:\meghana\skilltrack-mini` |
| Looked for the Console in VS Code | The Console is in the browser (Ctrl + Shift + J) |
| Chrome blocked pasting into the Console | Paste once, then type `allow pasting` right after the warning |
| `allow pasting` gave a SyntaxError | It was typed when no paste warning was showing; paste first, then type it |
| Confused "deadline" with "session date" | The deadline = "repeat until"; label renamed; validation added for deadlines before the first weekday |
| Duration / deadline fields misaligned | `.session-form { align-items: start }` + `.form-actions { grid-column: 1 / -1 }` |

## Known limitations (expected at this stage)
- Data lives only in one browser on one device; backup/restore moves it manually.
- Session "completed" status is weekly and reset manually ("Start a new week").
- The app doesn't automatically notice midnight passing in the "Today" view until the next action or refresh (the Upcoming panel refreshes every minute).

## Exact next step
**Version 1.0.0 — Step 4, Substep 1:** deployment concepts (hosting, servers, domains,
Git, GitHub, commits, branches, production); `git init`; create `README.md` and
`.gitignore`; make the first commit.