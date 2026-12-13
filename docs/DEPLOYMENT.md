# SkillTrack Mini — Deployment Guide

_Last updated: 2026-12-13 — Version 1.0.0_

This document explains how SkillTrack Mini Version 1 is deployed, how to release
an update safely, how to check production, and what to do when something goes wrong.

---

## 1. Environments

| Environment | URL | Purpose | Data location |
|---|---|---|---|
| **Development** | `http://127.0.0.1:5500/index.html` (VS Code Live Server) | Build and test changes | localStorage for origin `http://127.0.0.1:5500` |
| **Production** | https://skilltrack-mini.vercel.app | Real users | localStorage in **each visitor's own browser** for the production origin |

There is no staging environment in Version 1. Version 2 adds preview / staging deployments.

## 2. Services and accounts

| Service | Plan | Cost | Used for |
|---|---|---|---|
| GitHub | Free | ₹0 | Stores the repository; Vercel deploys from it |
| Vercel | Hobby | ₹0 | Hosts the static site over HTTPS on a global CDN |

Vercel Hobby notes (checked against Vercel's documentation on 2026-12-13):
- Free, for **personal, non-commercial** use only.
- If the free usage limits are exceeded, projects are **paused**, not charged.
- Hobby terms allow Vercel to use project content to train AI models. The repository is
  public and contains no secrets.
- **Never** switch to Pro or start a Pro trial for this project.

## 3. How a deployment flows

```mermaid
flowchart LR
  Dev["Laptop<br/>VS Code + Git"] -- "git push (branch main)" --> GH["GitHub<br/>YOUR-USERNAME/skilltrack-mini"]
  GH -- "new commit on main" --> V["Vercel<br/>clone → no build → deploy"]
  V --> CDN["Vercel CDN<br/>HTTPS"]
  CDN --> U1["Visitor 1<br/>own localStorage"]
  CDN --> U2["Visitor 2<br/>own localStorage"]
  CDN --> U3["Visitor 3<br/>own localStorage"]
```

- Every push to **`main`** creates a new **production deployment** automatically.
- Vercel only serves **files**. It never receives user data.
- Each deployment is kept, with its own unique URL. The production domain points to the newest one.

## 4. One-time setup (already done for v1.0.0)

1. `git init` in `D:\meghana\skilltrack-mini`; created `.gitignore` and `README.md`; first commit.
2. Created an **empty, public** GitHub repository `skilltrack-mini`
   (no README, .gitignore or license added on GitHub).
3. Connected and pushed:
   ```powershell
   git remote add origin https://github.com/YOUR-USERNAME/skilltrack-mini.git
   git branch -M main
   git push -u origin main
   ```
   First push: Git Credential Manager → "Sign in with your browser" → authorize.
4. Vercel: **Continue with GitHub** → Hobby → GitHub App access limited to
   **only `skilltrack-mini`** → **Import**.
5. Project settings (below) → **Deploy**.

## 5. Vercel project settings

| Setting | Value | Reason |
|---|---|---|
| Framework Preset | **Other** | Plain HTML/CSS/JS, no framework |
| Root Directory | `./` | `index.html` is at the repository root |
| Build Command | none (default) | Nothing to build |
| Output Directory | default (root, because there is no `public` folder) | Serve the files as they are |
| Install Command | none (default) | No `package.json` |
| Environment Variables | none | Version 1 has no configuration or secrets |
| Production Branch | `main` | Vercel's default |

Where to change them: Vercel → project → **Settings → Build and Deployment**.

## 6. Important URLs

| What | URL |
|---|---|
| Production site | https://skilltrack-mini.vercel.app |
| GitHub repository | https://github.com/YOUR-USERNAME/skilltrack-mini |
| v1.0.0 release | https://github.com/YOUR-USERNAME/skilltrack-mini/releases/tag/v1.0.0 |
| Vercel deployments | Vercel dashboard → project → **Deployments** |

Share **only the production domain**. Deployment-specific URLs are separate origins
(separate, empty data) and may ask for a Vercel login.

## 7. Routine update procedure (every change to production)

1. **Develop locally** with Live Server.
2. **Test locally:** run `docs/TEST_CHECKLIST.md` (at least the sections affected by the change).
   No red errors in the Console.
3. **Review the changes:**
   ```powershell
   git status
   git diff
   ```
4. **Commit:**
   ```powershell
   git add <files>
   git commit -m "Short description of the change"
   ```
5. **Push:** `git push`
6. **Watch Vercel:** Deployments → the new deployment shows **Ready** + **Production**.
   If it shows **Error**, open **Build Logs**.
7. **Smoke-test production** (section 8) with a hard refresh (**Ctrl + F5**).
8. **For an official release only:**
   - Move entries from `[Unreleased]` to a new version section in `CHANGELOG.md`; commit and push.
   - Check that Vercel's production deployment matches `git log --oneline -1`.
   - `git tag -a vX.Y.Z -m "message"` then `git push origin vX.Y.Z`
   - GitHub → Releases → **Draft a new release** → choose the tag → notes → **Publish release**.

Version numbers: MAJOR (breaking / big change), MINOR (new feature), PATCH (bug fix).

## 8. Production smoke test (after every deployment)

| # | Check | Expected |
|---|---|---|
| 1 | Open the production URL; Console open | Fully styled; **no red errors** |
| 2 | Navbar links | Each section scrolls into view |
| 3 | Click a predefined chip | Skill card appears; chip greyed with ✓ |
| 4 | Add a custom skill with Enter | Added; no page reload |
| 5 | Add 3 topics, tick 2 | 66% on the card; dashboard updates |
| 6 | Add a session; try an overlapping one | First added; overlap error on the second |
| 7 | Today view; Mark done | Correct filter; Completed badge |
| 8 | Upcoming sessions panel | Sessions with Today / Tomorrow / dates |
| 9 | F5, then close and reopen the browser | Data still there |
| 10 | Download backup | `.json` file downloads |
| 11 | Phone-size view (DevTools iPhone SE) or a real phone | Single column; no sideways page scrolling |
| 12 | Existing data after the deployment | Still present (same origin = same localStorage) |

## 9. Verification record — v1.0.0

| Item | Result |
|---|---|
| Date | 2026-12-13 |
| Released commit | ✏️ (short id from `git log --oneline` for "Add CHANGELOG for v1.0.0") |
| Vercel production deployment | Ready; matches the released commit |
| Full regression on production (TEST_CHECKLIST A–I, J1–J4, J8) | ✏️ passed / list failures |
| Real phone test | ✏️ device + browser, passed / issues |
| Microsoft Edge | ✏️ passed / issues |
| Data survives a redeploy | ✏️ passed |
| Local data moved to production via backup → restore | ✏️ done / not needed |
| Shared with friends | ✏️ yes / not yet, plus any feedback |

## 10. Data and environments

- Each **origin** (protocol + host + port) has its own localStorage:
  `127.0.0.1:5500`, `localhost:5500`, the production domain and every deployment URL are all separate.
- Each **browser**, **device** and **private window** is separate too. In-app browsers
  (WhatsApp, Instagram) may also be separate.
- **Deploying new code does not erase users' data**: the production origin stays the same,
  and `storage.js` checks and migrates existing data on load.
- To move data between environments or devices: **Your Data → Download backup** on the source,
  then **Restore from backup** on the destination.

## 11. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| 404 NOT_FOUND on the site | Wrong Root / Output Directory | Settings → Build and Deployment → Other, `./`, default output → Redeploy |
| No styling / `404` for CSS or JS in the Console | File name case mismatch (Linux is case-sensitive) or file not committed | Match names exactly; `git ls-files`; commit and push |
| Deployment **Error** | Build settings changed | Read **Build Logs**; restore the settings in section 5 |
| Old version still showing | Browser cache | Ctrl + F5 / Incognito |
| `git push` rejected (fetch first) | GitHub has commits you don't have | Stop and investigate before forcing anything |
| Push asks for a password / 403 | Credentials | Use browser sign-in; clear the GitHub entry in Windows Credential Manager |
| Friend's data "disappeared" | Different browser / device / private or in-app window | Use the same normal browser; download backups |

## 12. If a bad change reaches production

1. **Don't panic, and don't delete anything.** Vercel keeps previous deployments, and Git keeps every commit.
2. Note what's broken (Console errors, which feature, which commit).
3. Simplest safe fix in Version 1: undo the bad commit with a **new** commit, then push:
   ```powershell
   git revert <bad-commit-id>
   git push
   ```
   `git revert` creates a commit that reverses the changes, without rewriting history.
4. The known-good code is always available at tag **`v1.0.0`**.
5. Users' data lives in their browsers, so rolling back code does not delete it.

A full rollback procedure (Vercel deployment history, Git tags, data considerations)
will be written and practised in Version 2, Step 4 (`docs/ROLLBACK.md`).

## 13. Security checklist

- [x] The repository contains no passwords, keys or tokens.
- [x] `.gitignore` blocks `.env*` (except `.env.example`), `node_modules/` and personal backup files.
- [x] The Vercel GitHub App is limited to this one repository.
- [x] GitHub account protected with 2FA.
- [x] User input is rendered with `textContent` (XSS-safe).
- [x] Production served over HTTPS (automatic on Vercel).