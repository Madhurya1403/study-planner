import { isValidDateString } from './dateUtils.js';

export const MIN_DURATION_MINUTES = 1;
export const MAX_DURATION_MINUTES = 480;
export const MAX_SUBJECT_LENGTH = 100;
export const MAX_TOPIC_LENGTH = 200;
export const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const VALID_STATUSES = ['PENDING', 'COMPLETED'];

/**
 * Validate and normalize study session form inputs against REQ-CORE-01.
 */
export function validateSessionInput(input = {}) {
  const errors = {};

  const subject = typeof input.subject === 'string' ? input.subject.trim() : '';
  if (!subject) {
    errors.subject = 'Subject is required.';
  } else if (subject.length > MAX_SUBJECT_LENGTH) {
    errors.subject = `Subject must be at most ${MAX_SUBJECT_LENGTH} characters.`;
  }

  const topic = typeof input.topic === 'string' ? input.topic.trim() : '';
  if (!topic) {
    errors.topic = 'Topic is required.';
  } else if (topic.length > MAX_TOPIC_LENGTH) {
    errors.topic = `Topic must be at most ${MAX_TOPIC_LENGTH} characters.`;
  }

  const date = typeof input.date === 'string' ? input.date.trim() : '';
  if (!isValidDateString(date)) {
    errors.date = 'Enter a valid date in YYYY-MM-DD format.';
  }

  const rawDuration = input.duration;
  const parsedDuration =
    typeof rawDuration === 'number'
      ? rawDuration
      : typeof rawDuration === 'string' && rawDuration.trim() !== ''
        ? Number(rawDuration.trim())
        : NaN;

  if (
    !Number.isInteger(parsedDuration) ||
    parsedDuration < MIN_DURATION_MINUTES ||
    parsedDuration > MAX_DURATION_MINUTES
  ) {
    errors.duration = `Duration must be a whole number between ${MIN_DURATION_MINUTES} and ${MAX_DURATION_MINUTES} minutes.`;
  }

  const priority = input.priority ?? 'MEDIUM';
  if (!VALID_PRIORITIES.includes(priority)) {
    errors.priority = 'Select a valid priority.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, value: null };
  }

  return {
    valid: true,
    errors: {},
    value: {
      subject,
      topic,
      date,
      duration: parsedDuration,
      priority,
    },
  };
}
