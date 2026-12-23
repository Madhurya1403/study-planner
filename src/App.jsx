import { useCallback, useEffect, useMemo, useState } from 'react';
import { PomodoroTimer } from './components/PomodoroTimer.jsx';
import { ProgressSummary } from './components/ProgressSummary.jsx';
import { SessionFilters } from './components/SessionFilters.jsx';
import { SessionForm } from './components/SessionForm.jsx';
import { SessionList } from './components/SessionList.jsx';
import {
  computeProgressSummary,
  filterSessions,
  getUniqueSubjects,
  sortSessions,
} from './utils/sessionFilters.js';
import { loadSessions, saveSessions } from './utils/storage.js';

function createSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function App() {
  const [sessions, setSessions] = useState(() => loadSessions());
  const [filters, setFilters] = useState({ subject: 'ALL', status: 'ALL' });

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const subjects = useMemo(() => getUniqueSubjects(sessions), [sessions]);

  const visibleSessions = useMemo(
    () => sortSessions(filterSessions(sessions, filters)),
    [sessions, filters]
  );

  const summary = useMemo(() => computeProgressSummary(sessions), [sessions]);

  function handleAddSession(validatedInput) {
    const newSession = {
      id: createSessionId(),
      ...validatedInput,
      status: 'PENDING',
      pomodorosCompleted: 0,
      createdAt: new Date().toISOString(),
    };
    setSessions((prev) => [...prev, newSession]);
  }

  const handleFocusComplete = useCallback((sessionId) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId && session.status === 'PENDING'
          ? {
              ...session,
              pomodorosCompleted: (session.pomodorosCompleted ?? 0) + 1,
            }
          : session
      )
    );
  }, []);

  function handleToggleStatus(sessionId) {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? {
              ...session,
              status: session.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED',
            }
          : session
      )
    );
  }

  function handleDeleteSession(sessionId) {
    setSessions((prev) => prev.filter((session) => session.id !== sessionId));
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Study Planner</h1>
          <p className="app-subtitle">
            Plan focused study blocks, filter by subject, and track your completed progress.
          </p>
        </div>
      </header>

      <ProgressSummary summary={summary} />

      <main className="main-grid">
        <div className="sidebar-column">
          <SessionForm onAddSession={handleAddSession} />
          <PomodoroTimer
            sessions={sessions}
            onFocusComplete={handleFocusComplete}
          />
        </div>

        <section className="card planner-column" aria-labelledby="sessions-heading">
          <div className="section-header">
            <h2 id="sessions-heading">Study Schedule</h2>
            <SessionFilters
              subjects={subjects}
              filters={filters}
              onFilterChange={setFilters}
            />
          </div>

          <SessionList
            sessions={visibleSessions}
            onToggleStatus={handleToggleStatus}
            onDeleteSession={handleDeleteSession}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
