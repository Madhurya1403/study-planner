import { useEffect, useMemo, useRef, useState } from 'react';

export const FOCUS_DURATION_SECONDS = 25 * 60;
export const SHORT_BREAK_DURATION_SECONDS = 5 * 60;

export const TIMER_MODES = {
  FOCUS: 'FOCUS',
  SHORT_BREAK: 'SHORT_BREAK',
};

const MODE_DURATIONS = {
  [TIMER_MODES.FOCUS]: FOCUS_DURATION_SECONDS,
  [TIMER_MODES.SHORT_BREAK]: SHORT_BREAK_DURATION_SECONDS,
};

export function formatTimerSeconds(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
  const seconds = String(safeSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function PomodoroTimer({ sessions, onFocusComplete }) {
  const pendingSessions = useMemo(
    () => sessions.filter((session) => session.status === 'PENDING'),
    [sessions]
  );

  const [mode, setMode] = useState(TIMER_MODES.FOCUS);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_DURATION_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [completionMessage, setCompletionMessage] = useState('');
  const completionFiredRef = useRef(false);

  const selectedSession = useMemo(
    () => pendingSessions.find((session) => session.id === selectedSessionId) ?? null,
    [pendingSessions, selectedSessionId]
  );

  // Stop and clear timer if the active session is deleted or completed.
  useEffect(() => {
    if (selectedSessionId && !selectedSession) {
      setSelectedSessionId('');
      setIsRunning(false);
      setSecondsLeft(MODE_DURATIONS[mode]);
      setCompletionMessage('');
      completionFiredRef.current = false;
    }
  }, [selectedSessionId, selectedSession, mode]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0 && !completionFiredRef.current) {
      completionFiredRef.current = true;
      setIsRunning(false);

      if (mode === TIMER_MODES.FOCUS && selectedSessionId) {
        onFocusComplete(selectedSessionId);
        setCompletionMessage('Focus interval complete! Pomodoro recorded.');
      } else if (mode === TIMER_MODES.SHORT_BREAK) {
        setCompletionMessage('Short break complete! Ready to resume studying.');
      }
    }
  }, [isRunning, secondsLeft, mode, selectedSessionId, onFocusComplete]);

  function handleModeChange(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setIsRunning(false);
    setSecondsLeft(MODE_DURATIONS[nextMode]);
    setCompletionMessage('');
    completionFiredRef.current = false;
  }

  function handleSessionChange(event) {
    setSelectedSessionId(event.target.value);
    setIsRunning(false);
    setSecondsLeft(MODE_DURATIONS[mode]);
    setCompletionMessage('');
    completionFiredRef.current = false;
  }

  function handleStart() {
    if (mode === TIMER_MODES.FOCUS && !selectedSession) return;
    if (secondsLeft === 0) {
      setSecondsLeft(MODE_DURATIONS[mode]);
    }
    completionFiredRef.current = false;
    setCompletionMessage('');
    setIsRunning(true);
  }

  function handlePause() {
    setIsRunning(false);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(MODE_DURATIONS[mode]);
    setCompletionMessage('');
    completionFiredRef.current = false;
  }

  const canStart = mode === TIMER_MODES.SHORT_BREAK || Boolean(selectedSession);

  return (
    <section className="card timer-card" aria-labelledby="pomodoro-heading">
      <h2 id="pomodoro-heading">Pomodoro Focus Timer</h2>

      <div className="timer-modes" role="group" aria-label="Timer mode">
        <button
          type="button"
          className={`btn ${mode === TIMER_MODES.FOCUS ? 'btn-primary' : 'btn-secondary'}`}
          aria-pressed={mode === TIMER_MODES.FOCUS}
          onClick={() => handleModeChange(TIMER_MODES.FOCUS)}
        >
          Focus (25:00)
        </button>
        <button
          type="button"
          className={`btn ${mode === TIMER_MODES.SHORT_BREAK ? 'btn-primary' : 'btn-secondary'}`}
          aria-pressed={mode === TIMER_MODES.SHORT_BREAK}
          onClick={() => handleModeChange(TIMER_MODES.SHORT_BREAK)}
        >
          Short Break (05:00)
        </button>
      </div>

      <div className="form-field">
        <label htmlFor="pomodoro-session">Focus Target (Pending Only)</label>
        <select
          id="pomodoro-session"
          value={selectedSessionId}
          onChange={handleSessionChange}
        >
          <option value="">Select a pending session...</option>
          {pendingSessions.map((session) => (
            <option key={session.id} value={session.id}>
              {session.subject}: {session.topic}
            </option>
          ))}
        </select>
      </div>

      <div className="timer-display" data-testid="pomodoro-display">
        {formatTimerSeconds(secondsLeft)}
      </div>

      {mode === TIMER_MODES.FOCUS && !selectedSession && (
        <p className="timer-hint">
          Select a pending session above to start a focus interval.
        </p>
      )}

      {completionMessage && (
        <p className="timer-status" role="status">
          {completionMessage}
        </p>
      )}

      <div className="timer-controls">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!canStart || isRunning}
          onClick={handleStart}
        >
          Start
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={!isRunning}
          onClick={handlePause}
        >
          Pause
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleReset}
        >
          Reset
        </button>
      </div>
    </section>
  );
}
