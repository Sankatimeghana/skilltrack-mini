# SkillTrack Mini — Manual Test Checklist

Run this list after every significant change (regression testing).
Use Live Server: http://127.0.0.1:5500/index.html with the Console open.
Mark each test ✅ pass / ❌ fail. Any red Console error = fail.

**Before testing:** click **Download backup** so your real data is safe.

_Last full run: 2026-12-13 — Version 1.0.0 (Step 3 complete)_

## A. Page and layout
- [ ] A1. Page loads with no red errors in the Console
- [ ] A2. Navbar links scroll to Dashboard, Skills and Timetable; headings are not hidden
- [ ] A3. Desktop (≥900px): 4 stat cards in a row, 2 task lists side by side, 2 skill cards per row
- [ ] A4. Tablet (iPad Mini): 2×2 stat cards
- [ ] A5. Phone (iPhone SE): single column, no sideways page scroll, tables scroll inside their box
- [ ] A6. Session form: labels and inputs aligned in every row; buttons on their own row

## B. Skills
- [ ] B1. Fresh load (no saved data): "No skills added yet" and all stats are 0
- [ ] B2. Predefined chip adds the skill; the chip turns grey with ✓
- [ ] B3. Custom skill added with the button AND the Enter key; no page reload
- [ ] B4. Empty box → browser "Please fill out this field"
- [ ] B5. Only spaces → "Please enter a skill name."
- [ ] B6. One character → minimum length error
- [ ] B7. Duplicate with different capitals → duplicate error
- [ ] B8. "  Docker    Compose  " is saved as "Docker Compose"
- [ ] B9. Typing after an error clears the message and red border
- [ ] B10. Delete skill: the confirmation mentions topics AND sessions; Cancel keeps it; OK removes the skill, its topics and its sessions, and re-enables its chip

## C. Topics
- [ ] C1. Add a topic; the input stays focused for the next one
- [ ] C2. Duplicate in the same skill → error; same title in another skill → allowed
- [ ] C3. Only spaces / one character → errors
- [ ] C4. Edit → Save renames; Edit → Cancel changes nothing
- [ ] C5. Rename to a different capitalisation of its own title → allowed
- [ ] C6. Rename to another existing topic → duplicate error, stays in edit mode
- [ ] C7. Tick / untick updates the strike-through, card % and bar
- [ ] C8. Delete a topic → removed, % recalculates
- [ ] C9. Delete every topic → "No topics yet" and 0% (never NaN)

## D. Progress and dashboard
- [ ] D1. 2 of 3 topics → 66%
- [ ] D2. Skill A 1/1 + Skill B 0/3 → overall 25%
- [ ] D3. Overall 100% only when every topic is complete
- [ ] D4. Topics move between the Pending and Completed lists
- [ ] D5. Renaming / deleting a topic updates the lists immediately
- [ ] D6. Long lists scroll inside their card

## E. Security and accessibility
- [ ] E1. A skill / topic named `<b>test</b>` shows as plain text
- [ ] E2. Keyboard only (Tab / Space / Enter) can add skills, topics and sessions, tick topics, and use the timetable buttons
- [ ] E3. Focus stays on the same checkbox / button after acting
- [ ] E4. Progress bars have role="progressbar" and a correct aria-valuenow
- [ ] E5. View buttons have aria-pressed="true" on the active view

## F. Browsers
- [ ] F1. Everything works in Chrome
- [ ] F2. Everything works in Microsoft Edge

## G. Timetable: adding and validation
- [ ] G1. No skills → the Skill dropdown is disabled ("Add a skill first")
- [ ] G2. Valid session → row shows start–end time, duration (e.g. "1 h 30 min"), deadline or "—"
- [ ] G3. Overlap on the same day → error naming the clashing session
- [ ] G4. Back-to-back (18:00–19:00 then 19:00) → allowed
- [ ] G5. Same time on a different day → allowed
- [ ] G6. Session past midnight (e.g. 23:30 + 60 min) → error
- [ ] G7. Duration not in 15-minute steps (Console: validateSession with 20) → error
- [ ] G8. Date picker does not offer past dates
- [ ] G9. Deadline before the first matching weekday → "There is no <day> between today and …"
- [ ] G10. A valid deadline → success message says how many sessions fit
- [ ] G11. The selected skill stays selected when skills / topics change elsewhere

## H. Timetable: views, actions and upcoming
- [ ] H1. Rows sorted Monday → Sunday, then by time; saved order unchanged (Application tab)
- [ ] H2. Today view shows only today's sessions, or "No sessions planned for <day>"
- [ ] H3. Summary line shows session count, total time and completed count
- [ ] H4. Mark done ↔ Undo changes the badge and row style
- [ ] H5. Edit → Save changes updates and re-sorts; Edit → Cancel changes nothing; the edited row is highlighted
- [ ] H6. Editing a session without changes → saves (no clash with itself)
- [ ] H7. Delete a session (also while editing it → the form returns to Add mode)
- [ ] H8. "Start a new week" disabled when nothing is completed; resets all ticks after confirmation
- [ ] H9. Upcoming panel: Today / Tomorrow / date, sorted by date then time, max 5, badge = total
- [ ] H10. Session happening now → "In progress"; finished today → next week's date
- [ ] H11. Completed sessions and ended series are not in Upcoming
- [ ] H12. Deadline badges: "Due today", "Due in N day(s)" (≤7), "Deadline passed" + red warning
- [ ] H13. Upcoming refreshes within a minute without wiping text typed in a topic box

## I. Persistence (localStorage)
- [ ] I1. Data survives F5
- [ ] I2. Data survives closing and reopening the browser
- [ ] I3. Application tab shows the key `skilltrack-mini:data` with JSON (schemaVersion, skills, sessions)
- [ ] I4. http://localhost:5500 shows separate (empty) data → the origin rule
- [ ] I5. UI state (Today view, edit mode) resets on F5; data does not

## J. Backup and data safety
- [ ] J1. Download backup → a readable .json file with "app", "exportedAt", "data"
- [ ] J2. Restore → confirmation with counts → data replaced; a `backup:before-restore` key is created
- [ ] J3. Restore → Cancel → nothing changes
- [ ] J4. Invalid file → "This file is not a valid SkillTrack backup."
- [ ] J5. Broken JSON in storage (`{broken`) → "corrupted" warning, backup key, app empty
- [ ] J6. One damaged record (e.g. day "Funday") → "repaired" warning, everything else loads; no warning on the next F5
- [ ] J7. schemaVersion 99 → "newer version" warning, data backed up untouched; restore from file recovers
- [ ] J8. "Saved data size" line is shown and grows as data is added

## Known limitations (expected at the end of Version 1, Step 3)
- Data lives only in this browser on this device (backup/restore moves it manually).
- Not deployed yet — Version 1, Step 4.