// =========================================================
// SkillTrack Mini: storage.js
// Everything about saving, loading, checking, upgrading and
// backing up data lives here.
//
// app.js uses: loadAppData, saveAppData, createBackupText,
// parseBackupText, backupRawData, getSavedDataSize,
// and the DATA FORMAT RULES below.
// =========================================================

// ---------- 1. STORAGE SETTINGS ----------
const STORAGE_KEY = "skilltrack-mini:data";
const BACKUP_KEY_PREFIX = `${STORAGE_KEY}:backup:`;   // NEW in Step 3.5
const CURRENT_SCHEMA_VERSION = 1;                     // version of the data FORMAT
const BACKUP_APP_NAME = "SkillTrack Mini";            // NEW in Step 3.5: label inside backup files
const MAX_IMPORT_BYTES = 1024 * 1024;                 // NEW in Step 3.5: 1 MB limit for backup files

// ---------- 2. DATA FORMAT RULES ----------
// MOVED here from app.js in Step 3.5. These rules describe what valid data
// looks like, so they belong with the data layer. app.js uses them too
// (both files share the page's global scope, and storage.js loads first).
const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SESSION_MIN_MINUTES = 15;
const SESSION_MAX_MINUTES = 480;  // 8 hours
const SESSION_STEP_MINUTES = 15;
const MINUTES_PER_DAY = 24 * 60;  // 1440
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;  // "HH:MM", 00:00–23:59
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;          // "YYYY-MM-DD"

// ---------- 3. BASICS ----------

// A fresh, empty data object for brand-new users.
function createEmptyAppData() {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    skills: [],
    sessions: []
  };
}

// Checks whether this browser allows localStorage.
function isStorageAvailable() {
  try {
    const testKey = "skilltrack-mini:test";
    localStorage.setItem(testKey, "ok");
    localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    return false;
  }
}

// NEW in Step 3.5: an Error with a "code" so callers can tell problems apart.
function createDataError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

// CHANGED in Step 3.5 (was backupCorruptedData):
// Saves a copy of some raw text under a new backup key, e.g.
// "skilltrack-mini:data:backup:corrupted:1765612345678".
// Skips it if an identical backup already exists (so reloading doesn't pile up copies).
// Returns the backup key, or null if the backup could not be saved.
function backupRawData(rawText, reason) {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key !== null && key.startsWith(BACKUP_KEY_PREFIX) && localStorage.getItem(key) === rawText) {
        return key; // this exact data is already backed up
      }
    }

    const backupKey = `${BACKUP_KEY_PREFIX}${reason}:${Date.now()}`;
    localStorage.setItem(backupKey, rawText);
    console.warn(`SkillTrack: a backup copy was saved as "${backupKey}".`);
    return backupKey;
  } catch (error) {
    console.error("SkillTrack: could not save a backup copy.", error);
    return null;
  }
}

// ---------- 4. MIGRATIONS (NEW in Step 3.5) ----------
// Each entry upgrades data FROM that version to the next one.
// Version 0 = early data saved before "schemaVersion" existed.
// When a future version changes the format, add:  1: (data) => ({ ...data, schemaVersion: 2, ... })
const MIGRATIONS = {
  0: (data) => ({
    ...data,
    schemaVersion: 1,
    sessions: Array.isArray(data.sessions) ? data.sessions : []
  })
};

// Upgrades data step by step until it reaches CURRENT_SCHEMA_VERSION.
function migrateData(data) {
  let version = typeof data.schemaVersion === "number" ? data.schemaVersion : 0;

  if (version > CURRENT_SCHEMA_VERSION) {
    throw createDataError(
      "newer-version",
      `Data uses schema version ${version}, but this app only understands up to ${CURRENT_SCHEMA_VERSION}.`
    );
  }

  let migrated = data;
  while (version < CURRENT_SCHEMA_VERSION) {
    const migrate = MIGRATIONS[version];
    if (typeof migrate !== "function") {
      throw createDataError("invalid", `No migration exists from schema version ${version}.`);
    }
    migrated = migrate(migrated);
    version = migrated.schemaVersion;
  }

  return migrated;
}

// ---------- 5. RECORD CHECKS (NEW in Step 3.5) ----------

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

// Keeps a valid date-time string; otherwise uses "now".
function toIsoString(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value))
    ? value
    : new Date().toISOString();
}

// Returns a clean topic, or null if it's unusable.
function sanitizeTopic(raw) {
  if (!isPlainObject(raw) || !isNonEmptyString(raw.id) || !isNonEmptyString(raw.title)) {
    return null;
  }
  return {
    id: raw.id,
    title: raw.title.trim(),
    completed: raw.completed === true,
    createdAt: toIsoString(raw.createdAt)
  };
}

// Returns a clean skill (with only its valid topics), or null if unusable.
// stats.dropped counts every skipped record.
function sanitizeSkill(raw, stats) {
  if (!isPlainObject(raw) || !isNonEmptyString(raw.id) || !isNonEmptyString(raw.name)) {
    return null;
  }

  const topics = [];
  const seenTopicIds = new Set();

  if (Array.isArray(raw.topics)) {
    for (const rawTopic of raw.topics) {
      const topic = sanitizeTopic(rawTopic);
      if (topic === null || seenTopicIds.has(topic.id)) {
        stats.dropped++;
        continue;
      }
      seenTopicIds.add(topic.id);
      topics.push(topic);
    }
  }

  return {
    id: raw.id,
    name: raw.name.trim(),
    isCustom: raw.isCustom === true,
    createdAt: toIsoString(raw.createdAt),
    topics: topics
  };
}

// Returns a clean session, or null if unusable.
// validSkillIds = a Set of skill ids that survived checking.
function sanitizeSession(raw, validSkillIds) {
  if (!isPlainObject(raw) || !isNonEmptyString(raw.id)) {
    return null;
  }
  if (!validSkillIds.has(raw.skillId)) {
    return null; // points to a skill that doesn't exist
  }
  if (!DAYS_OF_WEEK.includes(raw.day)) {
    return null;
  }
  if (typeof raw.startTime !== "string" || !TIME_PATTERN.test(raw.startTime)) {
    return null;
  }

  const duration = raw.durationMinutes;
  if (!Number.isInteger(duration) || duration < SESSION_MIN_MINUTES || duration > SESSION_MAX_MINUTES) {
    return null;
  }

  const startMinutes = Number(raw.startTime.slice(0, 2)) * 60 + Number(raw.startTime.slice(3, 5));
  if (startMinutes + duration > MINUTES_PER_DAY) {
    return null; // would run past midnight
  }

  const deadline = raw.deadline === undefined ? null : raw.deadline;
  if (deadline !== null && (typeof deadline !== "string" || !DATE_PATTERN.test(deadline))) {
    return null;
  }

  return {
    id: raw.id,
    skillId: raw.skillId,
    day: raw.day,
    startTime: raw.startTime,
    durationMinutes: duration,
    deadline: deadline,
    completed: raw.completed === true,
    createdAt: toIsoString(raw.createdAt)
  };
}

// Checks every record. Returns { data, droppedCount }.
function sanitizeAppData(data) {
  const stats = { dropped: 0 };

  const skills = [];
  const skillIds = new Set();
  for (const rawSkill of data.skills) {
    const skill = sanitizeSkill(rawSkill, stats);
    if (skill === null || skillIds.has(skill.id)) {
      stats.dropped++;
      continue;
    }
    skillIds.add(skill.id);
    skills.push(skill);
  }

  const sessions = [];
  const sessionIds = new Set();
  const rawSessions = Array.isArray(data.sessions) ? data.sessions : [];
  for (const rawSession of rawSessions) {
    const session = sanitizeSession(rawSession, skillIds);
    if (session === null || sessionIds.has(session.id)) {
      stats.dropped++;
      continue;
    }
    sessionIds.add(session.id);
    sessions.push(session);
  }

  return {
    data: { schemaVersion: CURRENT_SCHEMA_VERSION, skills: skills, sessions: sessions },
    droppedCount: stats.dropped
  };
}

// NEW in Step 3.5: shape check → migrate → check every record.
// Throws a data error if the object is clearly not SkillTrack data.
function prepareData(parsed) {
  if (!isPlainObject(parsed) || !Array.isArray(parsed.skills)) {
    throw createDataError("invalid", "This is not SkillTrack data.");
  }
  const migrated = migrateData(parsed);
  return sanitizeAppData(migrated);
}

// ---------- 6. LOAD AND SAVE ----------

// Loads saved data. Returns { data, problem, droppedCount } where problem is:
//   null            → everything is fine
//   "unavailable"   → this browser blocks localStorage
//   "corrupted"     → saved data could not be read at all (backup kept, started empty)
//   "newer-version" → saved by a newer SkillTrack (backup kept, started empty)
//   "repaired"      → some damaged items were skipped (backup of the original kept)
function loadAppData() {
  if (!isStorageAvailable()) {
    return { data: createEmptyAppData(), problem: "unavailable", droppedCount: 0 };
  }

  const rawText = localStorage.getItem(STORAGE_KEY);
  if (rawText === null) {
    return { data: createEmptyAppData(), problem: null, droppedCount: 0 }; // first visit
  }

  try {
    const result = prepareData(JSON.parse(rawText));

    if (result.droppedCount > 0) {
      // Keep the original, then save the cleaned version so the warning
      // doesn't repeat on every reload.
      backupRawData(rawText, "repaired");
      saveAppData(result.data);
      return { data: result.data, problem: "repaired", droppedCount: result.droppedCount };
    }

    return { data: result.data, problem: null, droppedCount: 0 };
  } catch (error) {
    console.error("SkillTrack: saved data could not be loaded.", error);
    const problem = error.code === "newer-version" ? "newer-version" : "corrupted";
    backupRawData(rawText, problem);
    return { data: createEmptyAppData(), problem: problem, droppedCount: 0 };
  }
}

// Saves the whole app data object. Returns true if saved, false if not.
function saveAppData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("SkillTrack: could not save data.", error);
    return false;
  }
}

// ---------- 7. BACKUP FILES (NEW in Step 3.5) ----------

// The text written into a downloaded backup file.
function createBackupText(data) {
  const backup = {
    app: BACKUP_APP_NAME,
    exportedAt: new Date().toISOString(),
    schemaVersion: data.schemaVersion,
    data: data
  };
  return JSON.stringify(backup, null, 2); // indented, readable by humans
}

// Reads the text of a backup file. Accepts our backup format OR raw app data.
// Returns { data, droppedCount }. Throws if the file isn't usable.
function parseBackupText(text) {
  const parsed = JSON.parse(text); // throws SyntaxError if not JSON
  const payload = isPlainObject(parsed) && parsed.app === BACKUP_APP_NAME && isPlainObject(parsed.data)
    ? parsed.data
    : parsed;
  return prepareData(payload);
}

// Size of the saved data in bytes (0 if nothing saved or storage unavailable).
function getSavedDataSize() {
  try {
    const rawText = localStorage.getItem(STORAGE_KEY);
    return rawText === null ? 0 : new Blob([rawText]).size;
  } catch (error) {
    return 0;
  }
}