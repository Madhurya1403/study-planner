import { isValidDateString } from './dateUtils.js';
import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  VALID_PRIORITIES,
  VALID_STATUSES,
} from './sessionValidation.js';

export const STORAGE_KEY = 'study_planner_sessions_v1';

function isValidStoredSession(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.subject === 'string' &&
    item.subject.trim().length > 0 &&
    typeof item.topic === 'string' &&
    item.topic.trim().length > 0 &&
    isValidDateString(item.date) &&
    Number.isInteger(item.duration) &&
    item.duration >= MIN_DURATION_MINUTES &&
    item.duration <= MAX_DURATION_MINUTES &&
    VALID_PRIORITIES.includes(item.priority) &&
    VALID_STATUSES.includes(item.status) &&
    typeof item.createdAt === 'string' &&
    (item.pomodorosCompleted === undefined ||
      (Number.isInteger(item.pomodorosCompleted) && item.pomodorosCompleted >= 0))
  );
}

/**
 * Load study sessions from localStorage, recovering safely on invalid or corrupted data.
 */
export function loadSessions(storage = globalThis.localStorage) {
  try {
    if (!storage) return [];
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidStoredSession);
  } catch {
    return [];
  }
}

/**
 * Persist study sessions to localStorage.
 */
export function saveSessions(sessions, storage = globalThis.localStorage) {
  try {
    if (!storage) return;
    storage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota or private browsing write failures
  }
}
