import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';
import { STORAGE_KEY } from '../utils/storage.js';
import { PomodoroTimer, formatTimerSeconds } from './PomodoroTimer.jsx';

describe('PomodoroTimer (REQ-FEAT-01)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats seconds as MM:SS and excludes completed sessions from focus options', () => {
    expect(formatTimerSeconds(1500)).toBe('25:00');
    expect(formatTimerSeconds(300)).toBe('05:00');
    expect(formatTimerSeconds(5)).toBe('00:05');

    const sessions = [
      { id: 'p1', subject: 'Math', topic: 'Integrals', status: 'PENDING' },
      { id: 'c1', subject: 'History', topic: 'WWII', status: 'COMPLETED' },
    ];

    render(<PomodoroTimer sessions={sessions} onFocusComplete={vi.fn()} />);

    const select = screen.getByLabelText('Focus Target (Pending Only)');
    expect(within(select).getByRole('option', { name: 'Math: Integrals' })).toBeInTheDocument();
    expect(within(select).queryByRole('option', { name: 'History: WWII' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
  });

  it('runs a 25-minute focus countdown, stops at 00:00, increments pomodorosCompleted, and ignores short breaks', () => {
    const onFocusComplete = vi.fn();
    const sessions = [
      { id: 'p1', subject: 'Physics', topic: 'Optics', status: 'PENDING', pomodorosCompleted: 0 },
    ];

    render(<PomodoroTimer sessions={sessions} onFocusComplete={onFocusComplete} />);

    fireEvent.change(screen.getByLabelText('Focus Target (Pending Only)'), {
      target: { value: 'p1' },
    });

    const startBtn = screen.getByRole('button', { name: 'Start' });
    expect(startBtn).toBeEnabled();
    fireEvent.click(startBtn);

    act(() => {
      vi.advanceTimersByTime(1500 * 1000);
    });

    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('00:00');
    expect(onFocusComplete).toHaveBeenCalledTimes(1);
    expect(onFocusComplete).toHaveBeenCalledWith('p1');

    // Advancing more time must not cause negative countdown or duplicate completion calls
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('00:00');
    expect(onFocusComplete).toHaveBeenCalledTimes(1);

    // Short Break can run without incrementing pomodorosCompleted
    fireEvent.click(screen.getByRole('button', { name: 'Short Break (05:00)' }));
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('05:00');
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    act(() => {
      vi.advanceTimersByTime(300 * 1000);
    });

    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('00:00');
    expect(onFocusComplete).toHaveBeenCalledTimes(1);
  });

  it('supports pause, reset, and mode switching', () => {
    const sessions = [
      { id: 'p1', subject: 'CS', topic: 'Graphs', status: 'PENDING' },
    ];
    render(<PomodoroTimer sessions={sessions} onFocusComplete={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Focus Target (Pending Only)'), {
      target: { value: 'p1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    act(() => {
      vi.advanceTimersByTime(10 * 1000);
    });
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('24:50');

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => {
      vi.advanceTimersByTime(10 * 1000);
    });
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('24:50');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('25:00');
  });

  it('persists incremented pomodorosCompleted and resets cleanly if active session is completed or deleted', () => {
    const seed = [
      {
        id: 's1',
        subject: 'Biology',
        topic: 'Genetics',
        date: '2026-12-23',
        duration: 45,
        priority: 'HIGH',
        status: 'PENDING',
        pomodorosCompleted: 0,
        createdAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));

    render(<App />);

    fireEvent.change(screen.getByLabelText('Focus Target (Pending Only)'), {
      target: { value: 's1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    act(() => {
      vi.advanceTimersByTime(1500 * 1000);
    });

    expect(screen.getByText('1 pomodoro')).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(saved[0].pomodorosCompleted).toBe(1);

    // Start again, then mark the active session Completed mid-countdown
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('24:55');

    fireEvent.click(screen.getByRole('button', { name: 'Mark Completed' }));
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('25:00');
    expect(screen.getByLabelText('Focus Target (Pending Only)')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
  });

  it('clears active selection and resets timer when selected session is deleted and cleans up on unmount', () => {
    const seed = [
      {
        id: 's1',
        subject: 'Chemistry',
        topic: 'Acids & Bases',
        date: '2026-12-23',
        duration: 40,
        priority: 'MEDIUM',
        status: 'PENDING',
        pomodorosCompleted: 0,
        createdAt: '2026-12-23T09:00:00.000Z',
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));

    const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval');
    const { unmount } = render(<App />);

    fireEvent.change(screen.getByLabelText('Focus Target (Pending Only)'), {
      target: { value: 's1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('24:57');

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByTestId('pomodoro-display')).toHaveTextContent('25:00');
    expect(screen.getByLabelText('Focus Target (Pending Only)')).toHaveValue('');
    expect(clearIntervalSpy).toHaveBeenCalled();

    unmount();
    clearIntervalSpy.mockRestore();
  });
});
