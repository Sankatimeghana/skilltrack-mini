# SkillTrack Mini

**Learn. Plan. Track. Achieve.**

SkillTrack Mini helps college students and self-learners organise learning goals,
plan a weekly study timetable and track their progress, all in the browser.

<!-- CHANGED in Step 4.2: added the repository link -->
> **Status:** Version 1.0.0, a personal learning tracker (frontend only), ready for deployment.
> **Live site:** _coming soon (Version 1, Step 4)_
> **Repository:** # SkillTrack Mini

**Learn. Plan. Track. Achieve.**

SkillTrack Mini helps college students and self-learners organise learning goals,
plan a weekly study timetable and track their progress, all in the browser.

<!-- CHANGED in Step 4.2: added the repository link -->
> **Status:** Version 1.0.0, a personal learning tracker (frontend only), ready for deployment.
> **Live site:** _coming soon (Version 1, Step 4)_
> **Repository:** https://github.com/Sankatimeghana/skilltrack-mini

---

## Features (Version 1)

- **Skills:** choose predefined skills (Python & DSA, MERN, Git & GitHub, AWS, Certifications, GATE) or add your own
- **Topics:** add, edit, delete and tick off topics for each skill
- **Progress:** per-skill and overall progress bars; pending and completed topic lists
- **Study timetable:** weekly sessions with day, time, duration and an optional "repeat until" deadline
  - overlap, past-midnight and deadline validation
  - **This week** and **Today** views, Mark done / Edit / Delete, Start a new week
- **Upcoming sessions:** the next sessions with real dates, "In progress", "Due soon" and "Deadline passed" labels
- **Saved automatically** in the browser (localStorage)
- **Backup and restore:** download your data as a JSON file and restore it later
- **Data safety:** damaged records are skipped, never silently deleted; a backup copy is always kept
- Responsive (phone, tablet, desktop), keyboard accessible, XSS-safe

## Technology

| Area | Technology |
|---|---|
| Structure | HTML5 (semantic elements, accessible forms) |
| Styling | CSS3 (Flexbox, Grid, custom properties, mobile-first media queries) |
| Logic | Vanilla JavaScript (no frameworks) |
| Storage | Browser localStorage |
| Version control | Git and GitHub |
| Hosting | Vercel (static site) |

## Run it locally

1. Clone or download this repository.
2. Open the folder in **Visual Studio Code**.
3. Install the **Live Server** extension (by Ritwick Dey).
4. Open `index.html` and click **Go Live**.
5. The app opens at `http://127.0.0.1:5500/index.html`.

No installation, build step or database is needed.

## Project structure

```
skilltrack-mini/
├── index.html            # page structure
├── css/
│   └── style.css         # responsive styling
├── js/
│   ├── storage.js        # data rules, load/save, migrations, backups
│   └── app.js            # logic, validation, rendering, events
├── assets/images/        # images (optional)
├── docs/
│   ├── ARCHITECTURE.md   # diagrams, data model, design decisions
│   ├── TEST_CHECKLIST.md # manual regression tests
│   └── PROJECT_STATUS.md # progress record
├── README.md
└── .gitignore
```

## Where is my data stored?

Version 1 stores everything **only in your own browser** (localStorage). Nothing is sent to any server.
This means your data does not sync between devices or browsers, and clearing browsing data deletes it.
Use **Your Data → Download backup** regularly.

## Roadmap

- **Version 1.0.0:** personal learning tracker (HTML, CSS, JavaScript, localStorage) ← _current_
- **Version 2.0.0:** smart full-stack tracker: React, automatic timetable generation,
  Node.js + Express API, MongoDB Atlas, user accounts and cross-device sync

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Test checklist](docs/TEST_CHECKLIST.md)
- [Project status](docs/PROJECT_STATUS.md)

## Author

Built by **Meghana**, B.Tech Computer Science Engineering, as a hands-on project
to learn web development, deployment and software version management.

---

## Features (Version 1)

- **Skills:** choose predefined skills (Python & DSA, MERN, Git & GitHub, AWS, Certifications, GATE) or add your own
- **Topics:** add, edit, delete and tick off topics for each skill
- **Progress:** per-skill and overall progress bars; pending and completed topic lists
- **Study timetable:** weekly sessions with day, time, duration and an optional "repeat until" deadline
  - overlap, past-midnight and deadline validation
  - **This week** and **Today** views, Mark done / Edit / Delete, Start a new week
- **Upcoming sessions:** the next sessions with real dates, "In progress", "Due soon" and "Deadline passed" labels
- **Saved automatically** in the browser (localStorage)
- **Backup and restore:** download your data as a JSON file and restore it later
- **Data safety:** damaged records are skipped, never silently deleted; a backup copy is always kept
- Responsive (phone, tablet, desktop), keyboard accessible, XSS-safe

## Technology

| Area | Technology |
|---|---|
| Structure | HTML5 (semantic elements, accessible forms) |
| Styling | CSS3 (Flexbox, Grid, custom properties, mobile-first media queries) |
| Logic | Vanilla JavaScript (no frameworks) |
| Storage | Browser localStorage |
| Version control | Git and GitHub |
| Hosting | Vercel (static site) |

## Run it locally

1. Clone or download this repository.
2. Open the folder in **Visual Studio Code**.
3. Install the **Live Server** extension (by Ritwick Dey).
4. Open `index.html` and click **Go Live**.
5. The app opens at `http://127.0.0.1:5500/index.html`.

No installation, build step or database is needed.

## Project structure

```
skilltrack-mini/
├── index.html            # page structure
├── css/
│   └── style.css         # responsive styling
├── js/
│   ├── storage.js        # data rules, load/save, migrations, backups
│   └── app.js            # logic, validation, rendering, events
├── assets/images/        # images (optional)
├── docs/
│   ├── ARCHITECTURE.md   # diagrams, data model, design decisions
│   ├── TEST_CHECKLIST.md # manual regression tests
│   └── PROJECT_STATUS.md # progress record
├── README.md
└── .gitignore
```

## Where is my data stored?

Version 1 stores everything **only in your own browser** (localStorage). Nothing is sent to any server.
This means your data does not sync between devices or browsers, and clearing browsing data deletes it.
Use **Your Data → Download backup** regularly.

## Roadmap

- **Version 1.0.0:** personal learning tracker (HTML, CSS, JavaScript, localStorage) ← _current_
- **Version 2.0.0:** smart full-stack tracker: React, automatic timetable generation,
  Node.js + Express API, MongoDB Atlas, user accounts and cross-device sync

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Test checklist](docs/TEST_CHECKLIST.md)
- [Project status](docs/PROJECT_STATUS.md)

## Author

Built by **Meghana**, B.Tech Computer Science Engineering, as a hands-on project
to learn web development, deployment and software version management.