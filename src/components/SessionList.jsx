export function SessionList({ sessions, onToggleStatus, onDeleteSession }) {
  if (sessions.length === 0) {
    return (
      <p className="empty-state">
        No study sessions match your current view. Add a session to get started.
      </p>
    );
  }

  return (
    <ul className="session-list" aria-label="Study sessions">
      {sessions.map((session) => {
        const isCompleted = session.status === 'COMPLETED';
        return (
          <li
            key={session.id}
            className={`session-item ${isCompleted ? 'session-item--completed' : ''}`}
          >
            <div className="session-item__main">
              <div className="session-item__badges">
                <span className="badge badge--subject">{session.subject}</span>
                <span className={`badge badge--priority-${session.priority.toLowerCase()}`}>
                  {session.priority}
                </span>
                <span className={`badge badge--status-${session.status.toLowerCase()}`}>
                  {session.status}
                </span>
              </div>
              <h3 className="session-item__topic">{session.topic}</h3>
              <p className="session-item__meta">
                <span>{session.date}</span>
                <span>•</span>
                <span>{session.duration} min</span>
                <span>•</span>
                <span>
                  {session.pomodorosCompleted ?? 0}{' '}
                  {(session.pomodorosCompleted ?? 0) === 1 ? 'pomodoro' : 'pomodoros'}
                </span>
              </p>
            </div>

            <div className="session-item__actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onToggleStatus(session.id)}
              >
                {isCompleted ? 'Mark Pending' : 'Mark Completed'}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onDeleteSession(session.id)}
              >
                Delete
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
