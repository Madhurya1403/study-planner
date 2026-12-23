import { getTodayDateString } from './dateUtils.js';

export const DAILY_STREAK_MIN_MINUTES = 30;

function shiftDateString(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const shifted = new Date(year, month - 1, day + deltaDays);
  return getTodayDateString(shifted);
}

/**
 * Compute current and longest study streaks from sessions meeting the 30-minute threshold.
 */
export function computeStudyStreaks(sessions, todayStr = getTodayDateString()) {
  const sessionCountsByDate = new Map();

  for (const session of sessions) {
    if (session.duration >= DAILY_STREAK_MIN_MINUTES) {
      sessionCountsByDate.set(
        session.date,
        (sessionCountsByDate.get(session.date) ?? 0) + 1
      );
    }
  }

  let currentStreak = 0;
  let cursor = todayStr;
  while (sessionCountsByDate.has(cursor)) {
    currentStreak += sessionCountsByDate.get(cursor);
    cursor = shiftDateString(cursor, -1);
  }

  const sortedDates = [...sessionCountsByDate.keys()].sort();
  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate = null;

  for (const date of sortedDates) {
    const count = sessionCountsByDate.get(date);
    if (previousDate && shiftDateString(previousDate, 1) === date) {
      runningStreak += count;
    } else {
      runningStreak = count;
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }
    previousDate = date;
  }

  return { currentStreak, longestStreak };
}
