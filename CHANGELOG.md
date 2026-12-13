# Changelog

All notable changes to SkillTrack Mini are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/) (MAJOR.MINOR.PATCH).

## [Unreleased]

_Nothing yet. Version 2 work will be developed on the `feature/version-2` branch._

## [1.0.0] - 2026-12-13

First public release: a personal learning tracker that runs entirely in the browser.

### Added
- **Skills:** six predefined skills (Python & DSA, MERN Stack, Git & GitHub, AWS,
  Certifications, GATE Preparation) and custom skills, with validation
  (empty, length, case-insensitive duplicates) and delete with confirmation.
- **Topics:** add, edit, delete and complete topics for each skill, with per-skill
  duplicate checks.
- **Progress tracking:** per-skill and overall progress bars (topic-weighted, rounded down
  so 100% means truly complete), completed / pending counts and lists.
- **Weekly study timetable:** sessions with skill, day, start time, duration and an optional
  "repeat until" deadline; validation for overlaps, past-midnight sessions, 15-minute steps,
  past deadlines and deadlines before the first matching weekday.
- **Timetable views:** "This week" and "Today", sorted by day and time; Mark done / Undo,
  Edit, Delete; "Start a new week"; summary of sessions, planned time and completions.
- **Upcoming sessions panel:** next sessions with real dates (Today / Tomorrow / date),
  "In progress", "Due today", "Due in N days" and "Deadline passed" labels,
  refreshed every minute.
- **Automatic saving** in browser localStorage, restored when the site is reopened.
- **Data safety:** record-by-record checks on load, schema versioning with migrations,
  protection for data saved by newer versions, automatic backup copies before any
  risky change.
- **Backup and restore:** download data as a JSON file and restore it, with a safety copy
  of the current data.
- **Accessibility:** labelled forms, keyboard support, focus management, screen-reader
  announcements, accessible progress bars.
- **Responsive design:** mobile-first layout tested on phone, tablet and desktop.
- **Documentation:** README, architecture diagrams and data model, manual test checklist,
  project status.
- **Deployment:** hosted on Vercel (Hobby plan) with automatic deployments from `main`.

### Security
- All user-entered text is inserted with `textContent` (never `innerHTML`) to prevent XSS.
- `.gitignore` blocks environment files, dependencies and personal backup files from
  being committed.

### Known limitations
- Data is stored only in the current browser on the current device (no sync).
- Clearing browsing data or using private windows removes data unless a backup was downloaded.
- Session completion is weekly and must be reset manually with "Start a new week".

[Unreleased]: https://github.com/YOUR-USERNAME/skilltrack-mini/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Sankatimeghana/skilltrack-mini/releases/tag/v1.0.0