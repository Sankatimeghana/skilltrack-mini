# SkillTrack Mini — Project Status

_Last updated: 2026-12-13_

## Current version
- Version: **1.0.0 — RELEASED and DEPLOYED** 🎉
- Current major step: **Version 1, Step 4 — COMPLETE (Version 1 complete)**
- Next major step: **Version 2, Step 1 — Git branching and React migration**
  (starts only after Version 1 is confirmed deployed and tested)

## Project location and links
- Local folder: `D:\meghana\skilltrack-mini`
- Run locally: VS Code → `index.html` → **Go Live** → `http://127.0.0.1:5500/index.html`
- Production: https://skilltrack-mini.vercel.app
- Repository: https://github.com/YOUR-USERNAME/skilltrack-mini
- Release: https://github.com/YOUR-USERNAME/skilltrack-mini/releases/tag/v1.0.0

## Roadmap progress
### Version 1.0.0 — Personal Learning Tracker ✅
- [x] Step 1: Project setup and basic website
- [x] Step 2: Interactive learning tracker (JavaScript)
- [x] Step 3: Manual timetable and local storage
- [x] Step 4: First public deployment (Git, GitHub, Vercel, v1.0.0)

### Version 2.0.0 — Smart Full-Stack Learning Tracker
- [ ] Step 1: Git branching and React migration
- [ ] Step 2: Automatic timetable generation
- [ ] Step 3: Backend, authentication and cloud database
- [ ] Step 4: Safe production deployment and rollback

## Step 4 substeps completed (6 of 6)
- [x] 1. Deployment and Git concepts; `git init`; `.gitignore`; `README.md`; first commits
- [x] 2. Empty public GitHub repository; `git remote add origin`; `git push -u origin main` (browser sign-in via GCM)
- [x] 3. Vercel Hobby account via GitHub; imported with preset Other; first deployment; automatic redeploy on push
- [x] 4. Production regression, phone, Edge, Incognito tests; origin rule; data moved via backup/restore; redeploy keeps data; shared
- [x] 5. `CHANGELOG.md`; annotated tag `v1.0.0` pushed; GitHub Release published
- [x] 6. `docs/DEPLOYMENT.md`; ARCHITECTURE updated; CHANGELOG [Unreleased]; this status update

## Environment
- OS: Windows; Editor: VS Code (PowerShell terminal); Browsers: Chrome, Edge (+ phone: ✏️ device/browser)
- Git: name = Meghana; editor = `code --wait`; default branch = `main`
- ✏️ Git email: (GitHub noreply address / personal email)
- GitHub username: ✏️ YOUR-USERNAME
- VS Code extensions: Live Server; optional Markdown Preview Mermaid Support
- Hosting: Vercel Hobby (free, non-commercial personal use)

## Git status
- Repository: `origin` → https://github.com/YOUR-USERNAME/skilltrack-mini.git
- Current branch: **`main`** (tracks `origin/main`); working tree clean after the Step 4.6 commit
- Tags: **`v1.0.0`** (on the "Add CHANGELOG for v1.0.0" commit)
- Branch plan: `main` = stable production; `feature/version-2` = Version 2 development (not created yet)

## Deployment status
- Production: https://skilltrack-mini.vercel.app, **live**, auto-deploys from `main`
- Vercel settings: preset Other, root `./`, no build command, default output, no environment variables
- Last production verification: 2026-12-13 (see `docs/DEPLOYMENT.md` section 9)
- Staging / preview: none yet (Version 2)

## Project files
| File | Purpose |
|---|---|
| `index.html`, `css/style.css`, `js/storage.js`, `js/app.js` | The application |
| `README.md` | Project front page (live link, features, how to run) |
| `CHANGELOG.md` | Version history (1.0.0 + Unreleased) |
| `.gitignore` | Files Git must never track |
| `docs/ARCHITECTURE.md` | Diagrams, data model, design decisions, limitations |
| `docs/DEPLOYMENT.md` | Deployment guide and production checks |
| `docs/TEST_CHECKLIST.md` | Manual regression tests (A–J) |
| `docs/PROJECT_STATUS.md` | This progress record |

## Technologies learned
### Steps 1–3 (summary)
- HTML5, CSS3 (Flexbox, Grid, media queries), DevTools
- JavaScript: data types, arrays, objects, functions, loops, DOM, events, delegation,
  find / filter / reduce / sort, Set, spread, destructuring, async / await
- localStorage, JSON, origins, try / catch, schema migrations, data sanitising, backups
- Date and time maths, overlap detection, timers, testable functions

### Step 4
- Deployment, hosting, servers, domains and URLs, HTTPS, CDN, production vs development
- Git: repository, working directory / staging / commit, `init`, `status`, `add`, `diff`,
  `commit`, `log`, `restore`, `remote`, `push`, `-u` upstream, branches, `main`
- `.gitignore` patterns; README and Markdown
- GitHub: public repositories, Git Credential Manager (browser sign-in), email privacy
- Vercel: Hobby plan terms, GitHub App least privilege, framework preset, root/output
  directories, build logs, deployments list, production domain vs deployment URLs,
  automatic deployments, redeploy
- Production testing: smoke vs regression, real devices, browser isolation
- Semantic versioning, annotated tags, `git push origin <tag>`, GitHub Releases,
  Keep a Changelog, runbooks / deployment documentation, `git revert` (concept)

## Errors encountered and solutions
| Problem | Solution |
|---|---|
| Git already installed; editor option skipped | `git config --global core.editor "code --wait"` |
| Wanted the project on the D: drive | Created `D:\meghana\skilltrack-mini` |
| Looked for the Console in VS Code | The Console is in the browser (Ctrl + Shift + J) |
| Chrome blocked pasting into the Console | Paste first, then type `allow pasting` right after the warning |
| Confused "deadline" with "session date" | Deadline = "repeat until"; label renamed; validation added |
| Duration / deadline fields misaligned | `align-items: start` + `grid-column: 1 / -1` |
| A mistake during Step 4.1 | ✏️ (describe what happened and how it was fixed, or "resolved") |
| Unsure whether a README update changes the live URL | Same production domain; README isn't part of the app page; every commit to main still deploys |
| Unsure how to run the regression checklist on production | Do → check → mark each test on the live URL; quick 16-test version available |

## Known limitations of Version 1
- Data only in one browser on one device; backup/restore moves it manually.
- Weekly session completion is reset manually ("Start a new week").
- No staging environment; every push to `main` goes straight to production.

## Exact next step
**Version 2.0.0 — Step 1, Substep 1:** why developers use separate branches; feature branches,
pull requests, preview deployments, staging vs production; verify v1.0.0 in production and
on GitHub; create and switch to the branch `feature/version-2`.