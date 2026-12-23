import { describe, expect, it } from 'vitest';
import { computeStudyStreaks } from './streakUtils.js';

describe('computeStudyStreaks', () => {
  it('returns zero streaks when there are no qualifying 30-minute sessions', () => {
    const sessions = [
      { id: '1', date: '2026-12-23', duration: 20, status: 'COMPLETED' },
    ];
    expect(computeStudyStreaks(sessions, '2026-12-23')).toEqual({
      currentStreak: 0,
      longestStreak: 0,
    });
  });

  it('tracks consecutive days ending today and longest historical run', () => {
    const sessions = [
      { id: '1', date: '2026-12-10', duration: 45, status: 'COMPLETED' },
      { id: '2', date: '2026-12-11', duration: 30, status: 'COMPLETED' },
      { id: '3', date: '2026-12-12', duration: 60, status: 'COMPLETED' },
      { id: '4', date: '2026-12-22', duration: 40, status: 'COMPLETED' },
      { id: '5', date: '2026-12-23', duration: 35, status: 'COMPLETED' },
    ];

    expect(computeStudyStreaks(sessions, '2026-12-23')).toEqual({
      currentStreak: 2,
      longestStreak: 3,
    });
  });

  it('resets current streak to zero when today has no qualifying session', () => {
    const sessions = [
      { id: '1', date: '2026-12-21', duration: 30, status: 'COMPLETED' },
      { id: '2', date: '2026-12-22', duration: 45, status: 'COMPLETED' },
    ];

    expect(computeStudyStreaks(sessions, '2026-12-23')).toEqual({
      currentStreak: 0,
      longestStreak: 2,
    });
  });
});
