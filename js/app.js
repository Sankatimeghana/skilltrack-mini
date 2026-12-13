// =========================================================
// SkillTrack Mini: app.js
// Main application logic
// Depends on js/storage.js (loaded first in index.html), which provides
// loading/saving/backup functions AND the data format rules
// (DAYS_OF_WEEK, TIME_PATTERN, SESSION_MIN_MINUTES, ...).
// =========================================================

// ---------- 1. APP DATA: the single source of truth ----------
// Loaded from localStorage (see js/storage.js).
const loadResult = loadAppData();
const appData = loadResult.data;

// ---------- 2. SETTINGS ----------
const SKILL_NAME_MIN_LENGTH = 2;
const SKILL_NAME_MAX_LENGTH = 40;
const TOPIC_TITLE_MIN_LENGTH = 2;
const TOPIC_TITLE_MAX_LENGTH = 60;

// REMOVED in Step 3.5: DAYS_OF_WEEK, SESSION_MIN_MINUTES, SESSION_MAX_MINUTES,
// SESSION_STEP_MINUTES, MINUTES_PER_DAY, TIME_PATTERN, DATE_PATTERN
// → they now live in storage.js ("DATA FORMAT RULES").

const MS_PER_DAY = 24 * 60 * 60 * 1000; // milliseconds in one day

// Upcoming panel and deadline labels
const UPCOMING_LIMIT = 5;              // show at most 5 upcoming sessions
const DUE_SOON_DAYS = 7;               // "Due in N days" within a week
const REFRESH_INTERVAL_MS = 60 * 1000; // refresh the upcoming panel every minute

// ---------- 3. UI STATE ----------
// Temporary screen state. NOT user data, and never saved.
let editingTopicId = null;    // id of the topic being edited, or null
let editingSessionId = null;  // id of the session being edited, or null
let timetableView = "week";   // "week" or "today"

// ---------- 4. DOM REFERENCES ----------
const skillListElement = document.getElementById("skill-list");
const skillForm = document.getElementById("skill-form");
const skillNameInput = document.getElementById("skill-name");
const skillMessageElement = document.getElementById("skill-message");
const predefinedChips = document.querySelectorAll("#predefined-skills .chip");
const storageWarningElement = document.getElementById("storage-warning");

// Dashboard
const statSkillsElement = document.getElementById("stat-skills");
const statCompletedElement = document.getElementById("stat-completed");
const statPendingElement = document.getElementById("stat-pending");
const statProgressElement = document.getElementById("stat-progress");
const overallProgressBar = document.getElementById("overall-progress-bar");
const pendingListElement = document.getElementById("pending-list");
const completedListElement = document.getElementById("completed-list");
const pendingCountElement = document.getElementById("pending-count");
const completedCountElement = document.getElementById("completed-count");
const upcomingListElement = document.getElementById("upcoming-list");
const upcomingCountElement = document.getElementById("upcoming-count");
const upcomingNoteElement = document.getElementById("upcoming-note");

// Timetable
const sessionForm = document.getElementById("session-form");
const sessionSkillSelect = document.getElementById("session-skill");
const sessionDaySelect = document.getElementById("session-day");
const sessionTimeInput = document.getElementById("session-time");
const sessionDurationInput = document.getElementById("session-duration");
const sessionDeadlineInput = document.getElementById("session-deadline");
const sessionMessageElement = document.getElementById("session-message");
const timetableBody = document.getElementById("timetable-body");
const sessionFormTitle = document.getElementById("session-form-title");
const sessionSubmitButton = document.getElementById("session-submit");
const sessionCancelButton = document.getElementById("session-cancel");
const viewWeekButton = document.getElementById("view-week");
const viewTodayButton = document.getElementById("view-today");
const resetWeekButton = document.getElementById("reset-week");
const timetableSummary = document.getElementById("timetable-summary");

// Your Data (NEW in Step 3.5)
const exportButton = document.getElementById("export-button");
const importButton = document.getElementById("import-button");
const importFileInput = document.getElementById("import-file");
const dataMessageElement = document.getElementById("data-message");
const storageUsageElement = document.getElementById("storage-usage");

// ---------- 5. HELPER FUNCTIONS ----------

// Creates a unique id such as "skill-3f2a9c1e-...".
function generateId(prefix) {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return `${prefix}-${window.crypto.randomUUID()}`;
  }
  // Fallback for older browsers: time + random characters
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Shortcut for creating an element with an optional class and text.
function createElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text; // textContent = safe, never runs as code
  }
  return element;
}

// "  Docker    Compose " → "Docker Compose"
function normalizeText(rawText) {
  return rawText.trim().replace(/\s+/g, " ");
}

function findSkill(skillId) {
  return appData.skills.find((skill) => skill.id === skillId);
}

function findTopic(skill, topicId) {
  return skill.topics.find((topic) => topic.id === topicId);
}

function findSession(sessionId) {
  return appData.sessions.find((session) => session.id === sessionId);
}

// NEW in Step 3.5: 850 → "850 bytes", 3277 → "3.2 KB"
function formatBytes(bytes) {
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// ---------- 6. DATE AND TIME HELPERS ----------

// "18:30" → 1110 (minutes since midnight)
function timeToMinutes(timeText) {
  const parts = timeText.split(":");          // ["18", "30"]
  return Number(parts[0]) * 60 + Number(parts[1]);
}

// 1170 → "19:30"
function minutesToTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

// 90 → "1 h 30 min", 45 → "45 min", 120 → "2 h"
function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes} min`;
  } else if (minutes === 0) {
    return `${hours} h`;
  }
  return `${hours} h ${minutes} min`;
}

// A Date object → "YYYY-MM-DD" using LOCAL date parts
function toDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // months start at 0!
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// "2026-12-31" → a local Date (midnight, no UTC shift)
function dateFromString(dateText) {
  const parts = dateText.split("-").map(Number); // [2026, 12, 31]
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

// A new Date that is `days` days later (or earlier if negative)
function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// Today's date as "YYYY-MM-DD" in the user's LOCAL time zone.
// (toISOString() uses UTC, which is the previous day in India before 5:30 AM.)
function getTodayDateString() {
  return toDateString(new Date());
}

// "2026-12-31" → "31 Dec 2026"
function formatDate(dateText) {
  return dateFromString(dateText).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

// "Monday" → 0 … "Sunday" → 6
function getDayIndex(dayName) {
  return DAYS_OF_WEEK.indexOf(dayName);
}

// Today's weekday name, e.g. "Sunday".
// getDay(): Sunday = 0, Monday = 1 … Saturday = 6 → convert to our Monday-first list.
function getTodayDayName() {
  const jsDay = new Date().getDay();
  return DAYS_OF_WEEK[(jsDay + 6) % 7];
}

// Days from `fromDate` until the next `dayName` (0 if fromDate IS that day).
function daysUntilWeekday(dayName, fromDate) {
  const targetJsDay = (getDayIndex(dayName) + 1) % 7; // Monday(0) → 1 … Sunday(6) → 0
  return (targetJsDay - fromDate.getDay() + 7) % 7;
}

// Whole days from today until a "YYYY-MM-DD" date (negative = past)
function daysUntil(dateText) {
  const today = dateFromString(getTodayDateString());
  return Math.round((dateFromString(dateText) - today) / MS_PER_DAY);
}

// "Today", "Tomorrow", or e.g. "Tue, 15 Dec"
function formatRelativeDay(dateText) {
  const days = daysUntil(dateText);
  if (days === 0) {
    return "Today";
  } else if (days === 1) {
    return "Tomorrow";
  }
  return dateFromString(dateText).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

// How many times does `dayName` occur from today up to and including the deadline?
// Returns 0 if the first such day is after the deadline (the session would never happen).
function countSessionsBeforeDeadline(dayName, deadlineText) {
  const today = dateFromString(getTodayDateString());
  const deadline = dateFromString(deadlineText);
  const firstSession = addDays(today, daysUntilWeekday(dayName, today));

  if (firstSession > deadline) {
    return 0;
  }

  // Math.round protects against daylight-saving hour changes in some countries
  const daysBetween = Math.round((deadline - firstSession) / MS_PER_DAY);
  return Math.floor(daysBetween / 7) + 1;
}

// Label for a deadline, or null if no label is needed.
// Returns { type: "overdue" | "soon", label: "..." }
function getDeadlineStatus(deadlineText) {
  if (deadlineText === null) {
    return null;
  }

  const days = daysUntil(deadlineText);

  if (days < 0) {
    return { type: "overdue", label: "Deadline passed" };
  } else if (days === 0) {
    return { type: "soon", label: "Due today" };
  } else if (days <= DUE_SOON_DAYS) {
    return { type: "soon", label: `Due in ${days} day(s)` };
  }
  return null;
}

// The next real date/time a weekly session happens.
// If today is its day but it has already ENDED, the next one is in 7 days.
function getNextOccurrence(session, now) {
  const today = dateFromString(toDateString(now));
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = timeToMinutes(session.startTime);
  const endMinutes = startMinutes + session.durationMinutes;

  let daysAhead = daysUntilWeekday(session.day, today);
  if (daysAhead === 0 && nowMinutes >= endMinutes) {
    daysAhead = 7; // today's session is already over
  }

  const date = addDays(today, daysAhead);

  return {
    dateText: toDateString(date),
    startMinutes: startMinutes,
    endMinutes: endMinutes,
    isNow: daysAhead === 0 && nowMinutes >= startMinutes && nowMinutes < endMinutes
  };
}

// ---------- 7. SAVING ----------

// Shows the red warning at the top of the dashboard.
function showStorageWarning(text) {
  storageWarningElement.textContent = text;
  storageWarningElement.hidden = false;
}

// Call this after EVERY change to app data: saves, then redraws.
// (UI-only changes, like opening an edit form, call render() instead.)
function commitChanges() {
  const saved = saveAppData(appData);
  if (!saved) {
    showStorageWarning(
      "Your latest change could not be saved in this browser (storage may be full or blocked). It will be lost when you close the page."
    );
  }
  render();
}

// ---------- 8. PROGRESS CALCULATIONS ----------

// How many topics in one skill are completed (uses reduce)
function countCompletedTopics(skill) {
  return skill.topics.reduce((count, topic) => {
    return topic.completed ? count + 1 : count;
  }, 0);
}

// Converts "done out of total" to a whole-number percentage.
// Math.floor so 100% only appears when EVERYTHING is done.
function toPercent(done, total) {
  if (total === 0) {
    return 0; // avoid dividing by zero
  }
  return Math.floor((done / total) * 100);
}

function calculateSkillProgress(skill) {
  return toPercent(countCompletedTopics(skill), skill.topics.length);
}

// Overall progress = completed topics ÷ all topics (not an average of skills)
function calculateOverallStats() {
  const totalTopics = appData.skills.reduce((sum, skill) => {
    return sum + skill.topics.length;
  }, 0);

  const completedTopics = appData.skills.reduce((sum, skill) => {
    return sum + countCompletedTopics(skill);
  }, 0);

  return {
    totalSkills: appData.skills.length,
    totalTopics: totalTopics,
    completedTopics: completedTopics,
    pendingTopics: totalTopics - completedTopics,
    overallPercent: toPercent(completedTopics, totalTopics)
  };
}

// Every topic with the given status, labelled with its skill name.
function getTopicsByStatus(isCompleted) {
  const results = [];

  for (const skill of appData.skills) {
    for (const topic of skill.topics) {
      if (topic.completed === isCompleted) {
        results.push({ skillName: skill.name, title: topic.title });
      }
    }
  }

  return results;
}

// ---------- 9. SKILL LOGIC ----------

// Returns true if a skill with this name already exists (ignoring capitals).
function skillExists(name) {
  const target = name.toLowerCase();

  for (const skill of appData.skills) {
    if (skill.name.toLowerCase() === target) {
      return true;
    }
  }

  return false;
}

// Returns an error message, or "" if the name is valid.
function validateSkillName(name) {
  if (name === "") {
    return "Please enter a skill name.";
  } else if (name.length < SKILL_NAME_MIN_LENGTH) {
    return `Skill name must be at least ${SKILL_NAME_MIN_LENGTH} characters.`;
  } else if (name.length > SKILL_NAME_MAX_LENGTH) {
    return `Skill name must be ${SKILL_NAME_MAX_LENGTH} characters or fewer.`;
  } else if (skillExists(name)) {
    return `"${name}" is already in your skills.`;
  }

  return "";
}

// Validates and adds a skill. Returns { success, message }.
function addSkill(rawName, isCustom) {
  const name = normalizeText(rawName);
  const errorMessage = validateSkillName(name);

  if (errorMessage !== "") {
    return { success: false, message: errorMessage };
  }

  const newSkill = {
    id: generateId("skill"),
    name: name,
    isCustom: isCustom,
    createdAt: new Date().toISOString(),
    topics: []
  };

  appData.skills.push(newSkill);
  commitChanges();

  return { success: true, message: `"${name}" was added to your skills.` };
}

// How many timetable sessions belong to a skill
function countSessionsForSkill(skillId) {
  return appData.sessions.filter((session) => session.skillId === skillId).length;
}

// Removes a skill, all its topics AND all its timetable sessions (cascade delete).
function deleteSkill(skillId) {
  const skill = findSkill(skillId);
  if (!skill) {
    return { success: false, message: "Skill not found." };
  }

  appData.skills = appData.skills.filter((s) => s.id !== skillId);
  appData.sessions = appData.sessions.filter((session) => session.skillId !== skillId);
  editingTopicId = null;

  // If the session being edited was just removed, leave edit mode
  if (editingSessionId !== null && !findSession(editingSessionId)) {
    editingSessionId = null;
    sessionForm.reset();
  }

  commitChanges();

  return { success: true, message: `"${skill.name}" was deleted.` };
}

// ---------- 10. TOPIC LOGIC ----------

// True if this skill already has a topic with the same title (ignoring capitals).
// ignoreTopicId lets a topic keep its own title while being edited.
function topicExists(skill, title, ignoreTopicId) {
  const target = title.toLowerCase();

  for (const topic of skill.topics) {
    if (topic.id !== ignoreTopicId && topic.title.toLowerCase() === target) {
      return true;
    }
  }

  return false;
}

// Returns an error message, or "" if the title is valid.
function validateTopicTitle(skill, title, ignoreTopicId) {
  if (title === "") {
    return "Please enter a topic.";
  } else if (title.length < TOPIC_TITLE_MIN_LENGTH) {
    return `Topic must be at least ${TOPIC_TITLE_MIN_LENGTH} characters.`;
  } else if (title.length > TOPIC_TITLE_MAX_LENGTH) {
    return `Topic must be ${TOPIC_TITLE_MAX_LENGTH} characters or fewer.`;
  } else if (topicExists(skill, title, ignoreTopicId)) {
    return `"${title}" is already a topic in ${skill.name}.`;
  }

  return "";
}

function addTopic(skillId, rawTitle) {
  const skill = findSkill(skillId);
  if (!skill) {
    return { success: false, message: "Skill not found." };
  }

  const title = normalizeText(rawTitle);
  const errorMessage = validateTopicTitle(skill, title, null);
  if (errorMessage !== "") {
    return { success: false, message: errorMessage };
  }

  skill.topics.push({
    id: generateId("topic"),
    title: title,
    completed: false,
    createdAt: new Date().toISOString()
  });
  commitChanges();

  return { success: true, message: `Topic "${title}" added.` };
}

function updateTopicTitle(skillId, topicId, rawTitle) {
  const skill = findSkill(skillId);
  const topic = skill ? findTopic(skill, topicId) : undefined;
  if (!topic) {
    return { success: false, message: "Topic not found." };
  }

  const title = normalizeText(rawTitle);
  const errorMessage = validateTopicTitle(skill, title, topicId);
  if (errorMessage !== "") {
    return { success: false, message: errorMessage };
  }

  topic.title = title;
  editingTopicId = null; // leave edit mode
  commitChanges();

  return { success: true, message: `Topic renamed to "${title}".` };
}

function toggleTopic(skillId, topicId, isCompleted) {
  const skill = findSkill(skillId);
  const topic = skill ? findTopic(skill, topicId) : undefined;
  if (!topic) {
    return;
  }

  topic.completed = isCompleted;
  commitChanges();
}

function deleteTopic(skillId, topicId) {
  const skill = findSkill(skillId);
  const topic = skill ? findTopic(skill, topicId) : undefined;
  if (!topic) {
    return { success: false, message: "Topic not found." };
  }

  skill.topics = skill.topics.filter((t) => t.id !== topicId);
  commitChanges();

  return { success: true, message: `Topic "${topic.title}" deleted.` };
}

// ---------- 11. SESSION LOGIC ----------

// Returns an existing session on the same day whose time overlaps, or undefined.
// ignoreSessionId skips the session being edited (it can't clash with itself).
function findOverlappingSession(day, startMinutes, endMinutes, ignoreSessionId) {
  return appData.sessions.find((session) => {
    if (session.id === ignoreSessionId || session.day !== day) {
      return false;
    }
    const otherStart = timeToMinutes(session.startTime);
    const otherEnd = otherStart + session.durationMinutes;
    return startMinutes < otherEnd && otherStart < endMinutes; // the overlap rule
  });
}

// Checks every field of a session. Returns an error message, or "" if valid.
function validateSession(input, ignoreSessionId) {
  // 1. Skill
  if (appData.skills.length === 0) {
    return "Add a skill first (in the Skills section), then plan sessions for it.";
  }
  if (!input.skillId) {
    return "Please choose a skill.";
  }
  if (!findSkill(input.skillId)) {
    return "The selected skill no longer exists. Please choose another.";
  }

  // 2. Day
  if (!DAYS_OF_WEEK.includes(input.day)) {
    return "Please choose a day.";
  }

  // 3. Start time
  if (!TIME_PATTERN.test(input.startTime)) {
    return "Please enter a valid start time.";
  }

  // 4. Duration
  const duration = input.durationMinutes;
  if (!Number.isInteger(duration) || duration < SESSION_MIN_MINUTES || duration > SESSION_MAX_MINUTES) {
    return `Duration must be a whole number between ${SESSION_MIN_MINUTES} and ${SESSION_MAX_MINUTES} minutes.`;
  }
  if (duration % SESSION_STEP_MINUTES !== 0) {
    return `Duration must be in steps of ${SESSION_STEP_MINUTES} minutes (15, 30, 45, 60…).`;
  }

  // 5. Must finish by midnight
  const startMinutes = timeToMinutes(input.startTime);
  const endMinutes = startMinutes + duration;
  if (endMinutes > MINUTES_PER_DAY) {
    return "This session would run past midnight. Choose an earlier start time or a shorter duration.";
  }

  // 6. Deadline (optional)
  if (input.deadline !== null) {
    if (!DATE_PATTERN.test(input.deadline)) {
      return "Please enter a valid deadline.";
    }
    if (input.deadline < getTodayDateString()) {
      return "The deadline cannot be in the past.";
    }
    // At least one chosen weekday must fall before the deadline
    if (countSessionsBeforeDeadline(input.day, input.deadline) === 0) {
      return `There is no ${input.day} between today and ${formatDate(input.deadline)}, so this session would never happen. Choose a later deadline or a different day.`;
    }
  }

  // 7. No overlap with another session on the same day
  const clash = findOverlappingSession(input.day, startMinutes, endMinutes, ignoreSessionId);
  if (clash) {
    const clashSkill = findSkill(clash.skillId);
    const clashStart = timeToMinutes(clash.startTime);
    const clashEnd = minutesToTime(clashStart + clash.durationMinutes);
    const clashName = clashSkill ? clashSkill.name : "another";
    return `This overlaps with your ${clashName} session on ${clash.day} (${clash.startTime}–${clashEnd}).`;
  }

  return "";
}

// Builds a friendly sentence, adding how many sessions fit before the deadline
function describeSession(input) {
  const skill = findSkill(input.skillId);
  let text = `${skill.name} on ${input.day} at ${input.startTime}.`;

  if (input.deadline !== null) {
    const count = countSessionsBeforeDeadline(input.day, input.deadline);
    text += ` That's ${count} session(s) until ${formatDate(input.deadline)}.`;
  }

  return text;
}

// Validates and adds a session. Returns { success, message }.
function addSession(input) {
  const errorMessage = validateSession(input, null);
  if (errorMessage !== "") {
    return { success: false, message: errorMessage };
  }

  appData.sessions.push({
    id: generateId("session"),
    skillId: input.skillId,
    day: input.day,
    startTime: input.startTime,
    durationMinutes: input.durationMinutes,
    deadline: input.deadline,
    completed: false,
    createdAt: new Date().toISOString()
  });
  commitChanges();

  return { success: true, message: `Session added: ${describeSession(input)}` };
}

// Saves changes to an existing session. Keeps its id, createdAt and completed status.
function updateSession(sessionId, input) {
  const session = findSession(sessionId);
  if (!session) {
    return { success: false, message: "Session not found." };
  }

  const errorMessage = validateSession(input, sessionId); // ignore itself in the overlap check
  if (errorMessage !== "") {
    return { success: false, message: errorMessage };
  }

  session.skillId = input.skillId;
  session.day = input.day;
  session.startTime = input.startTime;
  session.durationMinutes = input.durationMinutes;
  session.deadline = input.deadline;

  editingSessionId = null; // leave edit mode
  commitChanges();

  return { success: true, message: `Session updated: ${describeSession(input)}` };
}

function toggleSessionCompleted(sessionId) {
  const session = findSession(sessionId);
  if (!session) {
    return;
  }

  session.completed = !session.completed; // flip true ↔ false
  commitChanges();
}

function deleteSession(sessionId) {
  const session = findSession(sessionId);
  if (!session) {
    return { success: false, message: "Session not found." };
  }

  appData.sessions = appData.sessions.filter((s) => s.id !== sessionId);

  if (editingSessionId === sessionId) {
    editingSessionId = null;
    sessionForm.reset();
  }

  commitChanges();
  return { success: true, message: `Session on ${session.day} at ${session.startTime} deleted.` };
}

// Clears every "completed" tick so the weekly plan can be reused
function resetWeek() {
  for (const session of appData.sessions) {
    session.completed = false;
  }
  commitChanges();
}

// Sort by day (Monday first), then by start time.
function compareSessions(a, b) {
  const dayDifference = getDayIndex(a.day) - getDayIndex(b.day);
  if (dayDifference !== 0) {
    return dayDifference;
  }
  return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
}

// Returns a SORTED COPY (never reorders appData.sessions)
function sortSessions(sessions) {
  return [...sessions].sort(compareSessions);
}

// The sessions to show for the current view
function getVisibleSessions() {
  if (timetableView === "today") {
    const today = getTodayDayName();
    return sortSessions(appData.sessions.filter((session) => session.day === today));
  }
  return sortSessions(appData.sessions);
}

// Pending sessions with their next real date, soonest first.
// Skips completed sessions and series whose deadline comes before the next occurrence.
function getUpcomingSessions(now) {
  const items = [];

  for (const session of appData.sessions) {
    if (session.completed) {
      continue; // done for this week
    }

    const occurrence = getNextOccurrence(session, now);

    if (session.deadline !== null && occurrence.dateText > session.deadline) {
      continue; // the repeating series has ended
    }

    items.push({ session: session, occurrence: occurrence });
  }

  items.sort((a, b) => {
    if (a.occurrence.dateText !== b.occurrence.dateText) {
      return a.occurrence.dateText < b.occurrence.dateText ? -1 : 1; // earlier date first
    }
    return a.occurrence.startMinutes - b.occurrence.startMinutes;    // then earlier time
  });

  return items;
}

// How many sessions have a deadline that has already passed
function countOverdueSessions() {
  return appData.sessions.filter((session) => {
    return session.deadline !== null && daysUntil(session.deadline) < 0;
  }).length;
}

// ---------- 12. MESSAGE AND FOCUS HELPERS ----------

// type is "success" or "error"
function showSkillMessage(text, type) {
  skillMessageElement.textContent = text;
  skillMessageElement.className = `form-message is-${type}`;
}

function clearSkillMessage() {
  skillMessageElement.textContent = "";
  skillMessageElement.className = "form-message";
  skillNameInput.removeAttribute("aria-invalid");
}

// Messages under the session form
function showSessionMessage(text, type) {
  sessionMessageElement.textContent = text;
  sessionMessageElement.className = `form-message is-${type}`;
}

function clearSessionMessage() {
  sessionMessageElement.textContent = "";
  sessionMessageElement.className = "form-message";
}

// NEW in Step 3.5: messages in the "Your Data" card
function showDataMessage(text, type) {
  dataMessageElement.textContent = text;
  dataMessageElement.className = `form-message is-${type}`;
}

// Find a skill card on screen by its skill id
function getSkillCard(skillId) {
  return skillListElement.querySelector(`[data-skill-id="${skillId}"]`);
}

// Message area inside one skill card
function showCardMessage(skillId, text, type) {
  const card = getSkillCard(skillId);
  if (!card) {
    return;
  }
  const messageElement = card.querySelector(".form-message");
  messageElement.textContent = text;
  messageElement.className = `form-message is-${type}`;
}

function clearCardMessage(skillId) {
  const card = getSkillCard(skillId);
  if (!card) {
    return;
  }
  const messageElement = card.querySelector(".form-message");
  messageElement.textContent = "";
  messageElement.className = "form-message";
}

// After a re-render, put keyboard focus back where the user was
function focusInCard(skillId, selector) {
  const card = getSkillCard(skillId);
  if (!card) {
    return null;
  }
  const element = card.querySelector(selector);
  if (element) {
    element.focus();
  }
  return element;
}

// Same idea for a button in a timetable row
function focusSessionButton(sessionId, action) {
  const button = timetableBody.querySelector(
    `tr[data-session-id="${sessionId}"] button[data-action="${action}"]`
  );
  if (button) {
    button.focus();
  }
}

// ---------- 13. SESSION EDIT MODE ----------

// Fill the form with a session's values and switch to "edit" mode.
function startEditingSession(sessionId) {
  const session = findSession(sessionId);
  if (!session) {
    return;
  }

  editingSessionId = sessionId;
  clearSessionMessage();
  render(); // rebuilds the dropdown and switches labels; UI state only

  sessionSkillSelect.value = session.skillId;
  sessionDaySelect.value = session.day;
  sessionTimeInput.value = session.startTime;
  sessionDurationInput.value = session.durationMinutes;
  sessionDeadlineInput.value = session.deadline === null ? "" : session.deadline;

  sessionForm.scrollIntoView({ behavior: "smooth", block: "center" });
  sessionSkillSelect.focus();
}

// Leave edit mode without saving.
function stopEditingSession() {
  const previousId = editingSessionId;
  editingSessionId = null;
  sessionForm.reset();
  clearSessionMessage();
  render(); // UI state only
  if (previousId) {
    focusSessionButton(previousId, "edit-session");
  }
}

// ---------- 14. RENDERING ----------

// Updates any progress bar (width + screen-reader value)
function setProgressBar(barElement, percent) {
  barElement.setAttribute("aria-valuenow", percent);
  barElement.querySelector(".progress-fill").style.width = `${percent}%`;
}

// Creates a small button tagged with a data-action
function createActionButton(text, action, className, ariaLabel) {
  const button = createElement("button", className, text);
  button.type = "button";
  button.dataset.action = action;
  if (ariaLabel) {
    button.setAttribute("aria-label", ariaLabel);
  }
  return button;
}

// A coloured deadline badge, or null if no label is needed
function createDeadlineBadge(deadlineText) {
  const status = getDeadlineStatus(deadlineText);
  if (!status) {
    return null;
  }
  return createElement("span", `status-badge is-${status.type}`, status.label);
}

// Topic row (or its edit form while being edited)
function createTopicItem(topic) {
  if (topic.id === editingTopicId) {
    return createTopicEditItem(topic);
  }

  const listItem = createElement("li", "topic-item");
  listItem.dataset.topicId = topic.id;

  if (topic.completed) {
    listItem.classList.add("completed");
  }

  const label = document.createElement("label");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = topic.completed;

  const titleSpan = createElement("span", "topic-title", topic.title);
  label.append(checkbox, titleSpan);

  const actions = createElement("div", "topic-actions");
  actions.append(
    createActionButton("Edit", "edit-topic", "btn-link", `Edit topic ${topic.title}`),
    createActionButton("Delete", "delete-topic", "btn-link danger", `Delete topic ${topic.title}`)
  );

  listItem.append(label, actions);
  return listItem;
}

// The row shown while a topic is being edited
function createTopicEditItem(topic) {
  const listItem = createElement("li", "topic-item");
  listItem.dataset.topicId = topic.id;

  const form = createElement("form", "inline-form topic-edit-form");
  form.dataset.action = "save-topic";

  const input = document.createElement("input");
  input.type = "text";
  input.value = topic.title;
  input.maxLength = TOPIC_TITLE_MAX_LENGTH;
  input.required = true;
  input.setAttribute("aria-label", "Edit topic title");

  const saveButton = createElement("button", "btn btn-small", "Save");
  saveButton.type = "submit";

  const cancelButton = createActionButton("Cancel", "cancel-edit", "btn-link");

  form.append(input, saveButton, cancelButton);
  listItem.append(form);
  return listItem;
}

// Build one skill card <article>
function createSkillCard(skill) {
  const progress = calculateSkillProgress(skill);

  const card = createElement("article", "skill-card");
  card.dataset.skillId = skill.id;

  // Header: skill name + percentage + Delete
  const header = createElement("div", "skill-card-header");
  header.append(
    createElement("h3", "", skill.name),
    createElement("span", "skill-percent", `${progress}%`),
    createActionButton("Delete", "delete-skill", "btn-link danger", `Delete skill ${skill.name}`)
  );

  // Progress bar (accessible)
  const progressBar = createElement("div", "progress-bar");
  progressBar.setAttribute("role", "progressbar");
  progressBar.setAttribute("aria-label", `${skill.name} progress`);
  progressBar.setAttribute("aria-valuemin", "0");
  progressBar.setAttribute("aria-valuemax", "100");
  progressBar.append(createElement("div", "progress-fill"));
  setProgressBar(progressBar, progress);

  // Topic list
  const topicList = createElement("ul", "topic-list");
  if (skill.topics.length === 0) {
    topicList.append(
      createElement("li", "topic-item empty-topic", "No topics yet. Add your first topic below.")
    );
  } else {
    for (const topic of skill.topics) {
      topicList.append(createTopicItem(topic));
    }
  }

  // "Add a topic" form
  const topicForm = createElement("form", "inline-form topic-form");
  topicForm.dataset.action = "add-topic";

  const topicInput = document.createElement("input");
  topicInput.type = "text";
  topicInput.placeholder = "Add a topic";
  topicInput.maxLength = TOPIC_TITLE_MAX_LENGTH;
  topicInput.required = true;
  topicInput.setAttribute("aria-label", `New topic for ${skill.name}`);

  const addButton = createElement("button", "btn btn-small", "Add");
  addButton.type = "submit";

  topicForm.append(topicInput, addButton);

  // Message area for this card
  const cardMessage = createElement("p", "form-message");
  cardMessage.setAttribute("role", "status");
  cardMessage.setAttribute("aria-live", "polite");

  card.append(header, progressBar, topicList, topicForm, cardMessage);
  return card;
}

// Grey out chips whose skill is already added
function updatePredefinedChips() {
  for (const chip of predefinedChips) {
    const alreadyAdded = skillExists(chip.dataset.skill);
    chip.disabled = alreadyAdded;
    chip.classList.toggle("chip-added", alreadyAdded);
  }
}

// Redraw every skill card from appData
function renderSkills() {
  skillListElement.replaceChildren();

  if (appData.skills.length === 0) {
    skillListElement.append(
      createElement("p", "empty-message", "No skills added yet. Choose or add a skill above.")
    );
  } else {
    for (const skill of appData.skills) {
      skillListElement.append(createSkillCard(skill));
    }
  }
}

// Fill one task list (pending or completed)
function renderTaskList(listElement, items, emptyText) {
  listElement.replaceChildren();

  if (items.length === 0) {
    listElement.append(createElement("li", "empty-message", emptyText));
    return;
  }

  for (const item of items) {
    const listItem = document.createElement("li");
    listItem.append(
      createElement("span", "task-title", item.title),
      createElement("span", "task-skill", item.skillName)
    );
    listElement.append(listItem);
  }
}

// Update every number and list on the dashboard
function renderDashboard() {
  const stats = calculateOverallStats();

  statSkillsElement.textContent = stats.totalSkills;
  statCompletedElement.textContent = stats.completedTopics;
  statPendingElement.textContent = stats.pendingTopics;
  statProgressElement.textContent = `${stats.overallPercent}%`;
  setProgressBar(overallProgressBar, stats.overallPercent);

  const pendingTopics = getTopicsByStatus(false);
  const completedTopics = getTopicsByStatus(true);

  pendingCountElement.textContent = pendingTopics.length;
  completedCountElement.textContent = completedTopics.length;

  renderTaskList(pendingListElement, pendingTopics, "No pending topics. Add topics to your skills.");
  renderTaskList(completedListElement, completedTopics, "Nothing completed yet. Tick a topic to see it here.");
}

// The "Upcoming sessions" panel on the dashboard.
// Called by render() AND by a 1-minute timer (so "In progress" stays accurate).
function renderUpcoming() {
  const now = new Date();
  const upcoming = getUpcomingSessions(now);
  const overdueCount = countOverdueSessions();

  upcomingCountElement.textContent = upcoming.length;
  upcomingListElement.replaceChildren();

  // Warning about passed deadlines
  if (overdueCount > 0) {
    upcomingNoteElement.textContent =
      `${overdueCount} session(s) have a deadline that has passed. Edit or delete them in the Study Timetable.`;
    upcomingNoteElement.hidden = false;
  } else {
    upcomingNoteElement.textContent = "";
    upcomingNoteElement.hidden = true;
  }

  // Empty states
  if (upcoming.length === 0) {
    const text = appData.sessions.length === 0
      ? "No sessions planned yet. Add one in the Study Timetable."
      : "Nothing upcoming. Every pending session is done for this week.";
    upcomingListElement.append(createElement("li", "empty-message", text));
    return;
  }

  // Show only the first few
  for (const item of upcoming.slice(0, UPCOMING_LIMIT)) {
    const { session, occurrence } = item; // destructuring
    const skill = findSkill(session.skillId);

    const listItem = createElement("li", "upcoming-item");
    listItem.append(
      createElement("span", "upcoming-when", formatRelativeDay(occurrence.dateText)),
      createElement(
        "span",
        "upcoming-time",
        `${minutesToTime(occurrence.startMinutes)}–${minutesToTime(occurrence.endMinutes)}`
      ),
      createElement("span", "upcoming-skill", skill ? skill.name : "Unknown skill")
    );

    if (occurrence.isNow) {
      listItem.append(createElement("span", "status-badge is-now", "In progress"));
    }

    const deadlineBadge = createDeadlineBadge(session.deadline);
    if (deadlineBadge) {
      listItem.append(deadlineBadge);
    }

    upcomingListElement.append(listItem);
  }
}

// Rebuild the Skill dropdown in the session form from appData
function renderSkillOptions() {
  const previouslySelected = sessionSkillSelect.value;
  sessionSkillSelect.replaceChildren();

  if (appData.skills.length === 0) {
    const option = createElement("option", "", "Add a skill first");
    option.value = "";
    sessionSkillSelect.append(option);
    sessionSkillSelect.disabled = true;
    return;
  }

  sessionSkillSelect.disabled = false;

  const placeholder = createElement("option", "", "-- Select a skill --");
  placeholder.value = "";
  sessionSkillSelect.append(placeholder);

  for (const skill of appData.skills) {
    const option = createElement("option", "", skill.name); // what the user sees
    option.value = skill.id;                                 // what the code receives
    sessionSkillSelect.append(option);
  }

  // Keep the user's choice if that skill still exists
  if (findSkill(previouslySelected)) {
    sessionSkillSelect.value = previouslySelected;
  }
}

// Switch the form's heading and buttons between "add" and "edit"
function renderSessionFormMode() {
  const isEditing = editingSessionId !== null;
  sessionFormTitle.textContent = isEditing ? "Edit study session" : "Add a study session";
  sessionSubmitButton.textContent = isEditing ? "Save changes" : "Add session";
  sessionCancelButton.hidden = !isEditing;
}

// Highlight the active view button
function renderViewSwitch() {
  const isToday = timetableView === "today";
  viewWeekButton.setAttribute("aria-pressed", String(!isToday));
  viewTodayButton.setAttribute("aria-pressed", String(isToday));
  viewTodayButton.textContent = `Today (${getTodayDayName()})`;

  // Nothing to reset → disable the button
  resetWeekButton.disabled = !appData.sessions.some((session) => session.completed);
}

// "This week: 5 session(s) · 6 h planned · 2 completed"
function renderTimetableSummary(sessions) {
  if (sessions.length === 0) {
    timetableSummary.textContent = "";
    return;
  }

  const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const completedCount = sessions.filter((session) => session.completed).length;
  const label = timetableView === "today" ? `Today (${getTodayDayName()})` : "This week";

  timetableSummary.textContent =
    `${label}: ${sessions.length} session(s) · ${formatDuration(totalMinutes)} planned · ${completedCount} completed`;
}

// Build one table row for a session
function createSessionRow(session) {
  const skill = findSkill(session.skillId);
  const skillName = skill ? skill.name : "Unknown skill";
  const startMinutes = timeToMinutes(session.startTime);
  const endTime = minutesToTime(startMinutes + session.durationMinutes);
  const description = `${skillName} on ${session.day} at ${session.startTime}`;

  const row = document.createElement("tr");
  row.dataset.sessionId = session.id;
  if (session.completed) {
    row.classList.add("session-completed");
  }
  if (session.id === editingSessionId) {
    row.classList.add("is-editing");
  }

  // Deadline date + optional "Due soon" / "Deadline passed" badge
  const deadlineCell = document.createElement("td");
  if (session.deadline === null) {
    deadlineCell.textContent = "—";
  } else {
    const deadlineInfo = createElement("div", "deadline-info");
    deadlineInfo.append(createElement("span", "", formatDate(session.deadline)));
    const deadlineBadge = createDeadlineBadge(session.deadline);
    if (deadlineBadge) {
      deadlineInfo.append(deadlineBadge);
    }
    deadlineCell.append(deadlineInfo);
  }

  // Status badge
  const statusCell = document.createElement("td");
  statusCell.append(
    createElement(
      "span",
      session.completed ? "status-badge is-done" : "status-badge is-pending",
      session.completed ? "Completed" : "Pending"
    )
  );

  // Action buttons
  const actionsCell = document.createElement("td");
  const actions = createElement("div", "session-actions");
  actions.append(
    createActionButton(
      session.completed ? "Undo" : "Mark done",
      "toggle-session",
      "btn-link",
      session.completed ? `Mark ${description} as not done` : `Mark ${description} as done`
    ),
    createActionButton("Edit", "edit-session", "btn-link", `Edit ${description}`),
    createActionButton("Delete", "delete-session", "btn-link danger", `Delete ${description}`)
  );
  actionsCell.append(actions);

  row.append(
    createElement("td", "", session.day),
    createElement("td", "", `${session.startTime}–${endTime}`),
    createElement("td", "", skillName),
    createElement("td", "", formatDuration(session.durationMinutes)),
    deadlineCell,
    statusCell,
    actionsCell
  );
  return row;
}

// Sorted, filtered by view, with actions
function renderTimetable() {
  const sessions = getVisibleSessions();
  timetableBody.replaceChildren();

  renderViewSwitch();
  renderTimetableSummary(sessions);

  if (sessions.length === 0) {
    const emptyText = timetableView === "today"
      ? `No sessions planned for ${getTodayDayName()}.`
      : "No study sessions yet. Add one above.";
    const row = document.createElement("tr");
    const cell = createElement("td", "empty-message", emptyText);
    cell.colSpan = 7;
    row.append(cell);
    timetableBody.append(row);
    return;
  }

  for (const session of sessions) {
    timetableBody.append(createSessionRow(session));
  }
}

// NEW in Step 3.5: "Saved data size: about 3.2 KB …"
function renderStorageUsage() {
  const size = getSavedDataSize();
  storageUsageElement.textContent =
    `Saved data size: about ${formatBytes(size)}. Browsers usually allow around 5 MB per website.`;
}

// ONE function that redraws everything from appData.
// CHANGED in Step 3.5: also shows the storage size.
function render() {
  renderSkills();
  renderDashboard();
  renderUpcoming();
  updatePredefinedChips();
  renderSkillOptions();
  renderSessionFormMode();
  renderTimetable();
  renderStorageUsage();
}

// ---------- 15. EVENT HANDLERS ----------

// Runs when the "Add skill" form is submitted
function handleSkillFormSubmit(event) {
  event.preventDefault();

  const result = addSkill(skillNameInput.value, true);

  if (result.success) {
    skillForm.reset();
    showSkillMessage(result.message, "success");
  } else {
    skillNameInput.setAttribute("aria-invalid", "true");
    showSkillMessage(result.message, "error");
  }

  skillNameInput.focus();
}

// Runs when a predefined chip is clicked
function handlePredefinedChipClick(event) {
  const chip = event.currentTarget;
  const result = addSkill(chip.dataset.skill, false);

  const messageType = result.success ? "success" : "error";
  showSkillMessage(result.message, messageType);
}

// Collect the session form's values into one object
function readSessionForm() {
  return {
    skillId: sessionSkillSelect.value,
    day: sessionDaySelect.value,
    startTime: sessionTimeInput.value,
    durationMinutes: Number(sessionDurationInput.value), // string → number
    deadline: sessionDeadlineInput.value === "" ? null : sessionDeadlineInput.value
  };
}

// Adds OR updates depending on edit mode
function handleSessionFormSubmit(event) {
  event.preventDefault();

  const input = readSessionForm();
  const wasEditingId = editingSessionId;
  const result = wasEditingId ? updateSession(wasEditingId, input) : addSession(input);

  if (result.success) {
    sessionForm.reset(); // clears fields; duration goes back to its default of 60
    showSessionMessage(result.message, "success");
    if (wasEditingId) {
      focusSessionButton(wasEditingId, "edit-session");
    } else {
      sessionSkillSelect.focus();
    }
  } else {
    showSessionMessage(result.message, "error");
  }
}

// One delegated click handler for every button in the timetable
function handleTimetableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const sessionId = button.closest("tr").dataset.sessionId;
  const action = button.dataset.action;

  if (action === "toggle-session") {
    toggleSessionCompleted(sessionId);
    focusSessionButton(sessionId, "toggle-session");
  } else if (action === "edit-session") {
    startEditingSession(sessionId);
  } else if (action === "delete-session") {
    const result = deleteSession(sessionId);
    showSessionMessage(result.message, "success");
  }
}

function handleViewButtonClick(event) {
  timetableView = event.currentTarget === viewTodayButton ? "today" : "week";
  render(); // UI state only
}

function handleResetWeekClick() {
  const completedCount = appData.sessions.filter((session) => session.completed).length;
  const confirmed = window.confirm(
    `Start a new week? This marks all ${completedCount} completed session(s) as pending again. Your timetable itself is kept.`
  );
  if (confirmed) {
    resetWeek();
    showSessionMessage("New week started: all sessions are pending again.", "success");
  }
}

// NEW in Step 3.5: download the data as a .json backup file
function handleExportClick() {
  const text = createBackupText(appData);
  const blob = new Blob([text], { type: "application/json" }); // a file-like object in memory
  const url = URL.createObjectURL(blob);                         // a temporary link to it

  const link = document.createElement("a");
  link.href = url;
  link.download = `skilltrack-backup-${getTodayDateString()}.json`; // suggested file name
  document.body.append(link);
  link.click();                 // starts the download
  link.remove();
  URL.revokeObjectURL(url);     // free the memory

  showDataMessage(
    `Backup downloaded (${appData.skills.length} skill(s), ${appData.sessions.length} session(s)). Keep the file somewhere safe.`,
    "success"
  );
}

// NEW in Step 3.5: the "Restore" button opens the hidden file picker
function handleImportClick() {
  importFileInput.click();
}

// NEW in Step 3.5: runs after the user picks a file.
// async = this function can "await" slow operations like reading a file.
async function handleImportFileChange() {
  const file = importFileInput.files[0];
  importFileInput.value = ""; // reset, so picking the same file again still triggers "change"

  if (!file) {
    return; // the user closed the picker without choosing
  }

  if (file.size > MAX_IMPORT_BYTES) {
    showDataMessage("That file is too large to be a SkillTrack backup (limit 1 MB).", "error");
    return;
  }

  // 1. Read the file
  let text;
  try {
    text = await file.text(); // waits until the whole file is read
  } catch (error) {
    showDataMessage("The file could not be read. Please try again.", "error");
    return;
  }

  // 2. Check it
  let result;
  try {
    result = parseBackupText(text);
  } catch (error) {
    const message = error.code === "newer-version"
      ? "This backup was made by a newer version of SkillTrack, so it can't be restored here."
      : "This file is not a valid SkillTrack backup.";
    showDataMessage(message, "error");
    return;
  }

  // 3. Ask before replacing anything
  const confirmed = window.confirm(
    `Replace your current data (${appData.skills.length} skill(s), ${appData.sessions.length} session(s)) ` +
    `with this backup (${result.data.skills.length} skill(s), ${result.data.sessions.length} session(s))?\n\n` +
    "A copy of your current data will be kept in this browser first."
  );
  if (!confirmed) {
    showDataMessage("Restore cancelled. Nothing was changed.", "success");
    return;
  }

  // 4. Safety copy of the CURRENT data. If that fails, don't replace anything.
  const safetyKey = backupRawData(JSON.stringify(appData), "before-restore");
  if (safetyKey === null) {
    showDataMessage("Restore cancelled: a safety copy of your current data could not be saved.", "error");
    return;
  }

  // 5. Replace the data. appData is a const, so we change its PROPERTIES.
  appData.schemaVersion = result.data.schemaVersion;
  appData.skills = result.data.skills;
  appData.sessions = result.data.sessions;

  editingTopicId = null;
  editingSessionId = null;
  sessionForm.reset();
  commitChanges();

  let message = `Backup restored: ${appData.skills.length} skill(s), ${appData.sessions.length} session(s).`;
  if (result.droppedCount > 0) {
    message += ` ${result.droppedCount} damaged item(s) in the file were skipped.`;
  }
  showDataMessage(message, "success");
}

// ===== Delegated handlers for everything inside #skill-list =====

// Any form submitted inside a skill card: "add-topic" or "save-topic"
function handleSkillListSubmit(event) {
  const form = event.target;
  const action = form.dataset.action;

  if (action !== "add-topic" && action !== "save-topic") {
    return; // not one of our forms
  }

  event.preventDefault();

  const skillId = form.closest(".skill-card").dataset.skillId;
  const input = form.querySelector('input[type="text"]');

  if (action === "add-topic") {
    const result = addTopic(skillId, input.value);
    if (result.success) {
      focusInCard(skillId, ".topic-form input"); // ready to type the next topic
      showCardMessage(skillId, result.message, "success");
    } else {
      input.setAttribute("aria-invalid", "true");
      showCardMessage(skillId, result.message, "error");
      input.focus();
    }
  } else {
    const topicId = form.closest(".topic-item").dataset.topicId;
    const result = updateTopicTitle(skillId, topicId, input.value);
    if (result.success) {
      focusInCard(skillId, `[data-topic-id="${topicId}"] input[type="checkbox"]`);
      showCardMessage(skillId, result.message, "success");
    } else {
      input.setAttribute("aria-invalid", "true");
      showCardMessage(skillId, result.message, "error");
      input.focus();
    }
  }
}

// Any button with a data-action clicked inside a skill card
function handleSkillListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return; // the click wasn't on one of our action buttons
  }

  const action = button.dataset.action;
  const skillId = button.closest(".skill-card").dataset.skillId;
  const skill = findSkill(skillId);
  if (!skill) {
    return;
  }

  // --- Skill-level action ---
  if (action === "delete-skill") {
    const sessionCount = countSessionsForSkill(skillId);
    const confirmed = window.confirm(
      `Delete "${skill.name}", its ${skill.topics.length} topic(s) and ${sessionCount} timetable session(s)? This cannot be undone.`
    );
    if (confirmed) {
      const result = deleteSkill(skillId);
      showSkillMessage(result.message, "success");
    }
    return;
  }

  // --- Topic-level actions ---
  const topicId = button.closest(".topic-item").dataset.topicId;

  if (action === "edit-topic") {
    editingTopicId = topicId;
    render(); // UI state only: nothing to save
    const editInput = focusInCard(skillId, ".topic-edit-form input");
    if (editInput) {
      editInput.select(); // highlight the text so it can be retyped quickly
    }
  } else if (action === "cancel-edit") {
    editingTopicId = null;
    render(); // UI state only: nothing to save
    focusInCard(skillId, `[data-topic-id="${topicId}"] input[type="checkbox"]`);
  } else if (action === "delete-topic") {
    const result = deleteTopic(skillId, topicId);
    showCardMessage(skillId, result.message, "success");
  }
}

// A topic checkbox was ticked or unticked
function handleSkillListChange(event) {
  const checkbox = event.target;
  if (!checkbox.matches('input[type="checkbox"]')) {
    return;
  }

  const skillId = checkbox.closest(".skill-card").dataset.skillId;
  const topicId = checkbox.closest(".topic-item").dataset.topicId;

  toggleTopic(skillId, topicId, checkbox.checked);
  focusInCard(skillId, `[data-topic-id="${topicId}"] input[type="checkbox"]`);
}

// Typing in any text box inside a card clears that card's old message
function handleSkillListInput(event) {
  const input = event.target;
  if (!input.matches('input[type="text"]')) {
    return;
  }

  input.removeAttribute("aria-invalid");
  const skillId = input.closest(".skill-card").dataset.skillId;
  clearCardMessage(skillId);
}

// ---------- 16. EVENT LISTENERS ----------
skillForm.addEventListener("submit", handleSkillFormSubmit);
skillNameInput.addEventListener("input", clearSkillMessage);

for (const chip of predefinedChips) {
  chip.addEventListener("click", handlePredefinedChipClick);
}

// Four listeners on #skill-list handle EVERY card,
// including cards created later by renderSkills().
skillListElement.addEventListener("submit", handleSkillListSubmit);
skillListElement.addEventListener("click", handleSkillListClick);
skillListElement.addEventListener("change", handleSkillListChange);
skillListElement.addEventListener("input", handleSkillListInput);

// Session form
sessionForm.addEventListener("submit", handleSessionFormSubmit);
sessionForm.addEventListener("input", clearSessionMessage);   // typing in time/number/date
sessionForm.addEventListener("change", clearSessionMessage);  // choosing from a dropdown

// Timetable controls
sessionCancelButton.addEventListener("click", stopEditingSession);
timetableBody.addEventListener("click", handleTimetableClick); // delegated: rows are re-created
viewWeekButton.addEventListener("click", handleViewButtonClick);
viewTodayButton.addEventListener("click", handleViewButtonClick);
resetWeekButton.addEventListener("click", handleResetWeekClick);

// NEW in Step 3.5: backup and restore
exportButton.addEventListener("click", handleExportClick);
importButton.addEventListener("click", handleImportClick);
importFileInput.addEventListener("change", handleImportFileChange);

// ---------- 17. START THE APP ----------
// CHANGED in Step 3.5: messages for every loading problem
if (loadResult.problem === "unavailable") {
  showStorageWarning(
    "Your browser is blocking storage, so SkillTrack cannot save your data. Changes will be lost when you close this page."
  );
} else if (loadResult.problem === "corrupted") {
  showStorageWarning(
    "Your saved data could not be read, so SkillTrack started fresh. A backup copy of the old data was kept in this browser."
  );
} else if (loadResult.problem === "newer-version") {
  showStorageWarning(
    "Your saved data was created by a newer version of SkillTrack, so this version can't use it. SkillTrack started fresh, and the newer data was kept safely in this browser."
  );
} else if (loadResult.problem === "repaired") {
  showStorageWarning(
    `${loadResult.droppedCount} damaged item(s) in your saved data could not be loaded and were skipped. Everything else was loaded, and a copy of the original data was kept in this browser.`
  );
}

// The date picker won't offer days before today
sessionDeadlineInput.min = getTodayDateString();

render();

// Keep "Today", "In progress" and deadline labels current.
// Only the upcoming panel refreshes, NOT the whole page, so nothing the
// user is typing gets wiped out.
setInterval(renderUpcoming, REFRESH_INTERVAL_MS);