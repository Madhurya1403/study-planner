const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Format a Date instance into a local YYYY-MM-DD string.
 * Avoids UTC offset shifts caused by Date.prototype.toISOString().
 */
export function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validate strict YYYY-MM-DD format and verify it represents a real calendar date.
 */
export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Compare two YYYY-MM-DD strings chronologically.
 */
export function compareDateStrings(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}
