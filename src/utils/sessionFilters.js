import { compareDateStrings } from './dateUtils.js';

/**
 * Filter sessions by subject and status combined with logical AND.
 */
export function filterSessions(sessions, { subject = 'ALL', status = 'ALL' } = {}) {
  return sessions.filter((session) => {
    const matchesSubject = subject === 'ALL' || session.subject === subject;
    const matchesStatus = status === 'ALL' || session.status === status;
    return matchesSubject && matchesStatus;
  });
}

/**
 * Return a new array of sessions sorted chronologically by date, then createdAt.
 */
export function sortSessions(sessions) {
  return [...sessions].sort((a, b) => {
    const dateComparison = compareDateStrings(a.date, b.date);
    if (dateComparison !== 0) return dateComparison;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

/**
 * Extract unique sorted subject names from sessions.
 */
export function getUniqueSubjects(sessions) {
  const subjects = new Set(sessions.map((session) => session.subject));
  return [...subjects].sort((a, b) => a.localeCompare(b));
}

/**
 * Compute aggregate progress metrics from all sessions.
 */
export function computeProgressSummary(sessions) {
  let completedSessions = 0;
  let completedMinutes = 0;

  for (const session of sessions) {
    if (session.status === 'COMPLETED') {
      completedSessions += 1;
      completedMinutes += session.duration;
    }
  }

  return {
    totalSessions: sessions.length,
    completedSessions,
    pendingSessions: sessions.length - completedSessions,
    completedMinutes,
  };
}
