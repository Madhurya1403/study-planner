import { describe, expect, it } from 'vitest';
import { getTodayDateString, isValidDateString } from './dateUtils.js';
import { computeProgressSummary, filterSessions, sortSessions } from './sessionFilters.js';
import { validateSessionInput } from './sessionValidation.js';
import { STORAGE_KEY, loadSessions, saveSessions } from './storage.js';

describe('dateUtils', () => {
  it('validates real calendar dates in YYYY-MM-DD format', () => {
    expect(isValidDateString('2026-12-23')).toBe(true);
    expect(isValidDateString('2026-02-28')).toBe(true);
    expect(isValidDateString('2026-02-30')).toBe(false);
    expect(isValidDateString('2026-13-01')).toBe(false);
    expect(isValidDateString('23-12-2026')).toBe(false);
  });

  it('formats local today string without UTC drift', () => {
    const sample = new Date(2026, 0, 5, 23, 55, 0);
    expect(getTodayDateString(sample)).toBe('2026-01-05');
  });
});

describe('validateSessionInput', () => {
  it('trims subject and topic and accepts valid integer duration', () => {
    const result = validateSessionInput({
      subject: '  Physics  ',
      topic: '  Kinematics  ',
      date: '2026-12-24',
      duration: '60',
      priority: 'HIGH',
    });

    expect(result.valid).toBe(true);
    expect(result.value).toEqual({
      subject: 'Physics',
      topic: 'Kinematics',
      date: '2026-12-24',
      duration: 60,
      priority: 'HIGH',
    });
  });

  it('rejects whitespace-only fields, non-integers, and out-of-range durations', () => {
    const result = validateSessionInput({
      subject: '   ',
      topic: '',
      date: '2026-02-30',
      duration: '45.5',
      priority: 'URGENT',
    });

    expect(result.valid).toBe(false);
    expect(result.errors.subject).toBeDefined();
    expect(result.errors.topic).toBeDefined();
    expect(result.errors.date).toBeDefined();
    expect(result.errors.duration).toBeDefined();
    expect(result.errors.priority).toBeDefined();
  });

  it('rejects duration below 1 or above 480', () => {
    expect(
      validateSessionInput({
        subject: 'Math',
        topic: 'Limits',
        date: '2026-12-24',
        duration: 0,
        priority: 'LOW',
      }).valid
    ).toBe(false);

    expect(
      validateSessionInput({
        subject: 'Math',
        topic: 'Limits',
        date: '2026-12-24',
        duration: 481,
        priority: 'LOW',
      }).valid
    ).toBe(false);
  });
});

describe('sessionFilters & storage', () => {
  it('filters by subject and status using logical AND and computes summary', () => {
    const sessions = [
      {
        id: '1',
        subject: 'Math',
        topic: 'Integrals',
        date: '2026-12-25',
        duration: 45,
        priority: 'HIGH',
        status: 'COMPLETED',
        createdAt: '2026-12-23T10:00:00.000Z',
      },
      {
        id: '2',
        subject: 'Math',
        topic: 'Derivatives',
        date: '2026-12-24',
        duration: 30,
        priority: 'MEDIUM',
        status: 'PENDING',
        createdAt: '2026-12-23T10:01:00.000Z',
      },
      {
        id: '3',
        subject: 'Biology',
        topic: 'Cell Division',
        date: '2026-12-23',
        duration: 60,
        priority: 'LOW',
        status: 'PENDING',
        createdAt: '2026-12-23T10:02:00.000Z',
      },
    ];

    const filtered = sortSessions(
      filterSessions(sessions, { subject: 'Math', status: 'PENDING' })
    );
    expect(filtered.map((s) => s.id)).toEqual(['2']);

    expect(computeProgressSummary(sessions)).toEqual({
      totalSessions: 3,
      completedSessions: 1,
      pendingSessions: 2,
      completedMinutes: 45,
    });
  });

  it('recovers safely when localStorage contains malformed JSON', () => {
    const fakeStorage = {
      getItem: () => '{broken json',
      setItem: () => {},
    };
    expect(loadSessions(fakeStorage)).toEqual([]);

    const memory = new Map();
    const realishStorage = {
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => memory.set(k, v),
    };
    const valid = [
      {
        id: 'abc',
        subject: 'CS',
        topic: 'Trees',
        date: '2026-12-23',
        duration: 50,
        priority: 'MEDIUM',
        status: 'PENDING',
        createdAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    saveSessions(valid, realishStorage);
    expect(memory.get(STORAGE_KEY)).toBeDefined();
    expect(loadSessions(realishStorage)).toEqual(valid);
  });
});
