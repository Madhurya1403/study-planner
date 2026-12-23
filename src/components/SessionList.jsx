import { useState } from 'react';
import { VALID_PRIORITIES } from '../utils/sessionValidation.js';

export function SessionList({
  sessions,
  onToggleStatus,
  onDeleteSession,
  onSaveEdit,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({
    subject: '',
    topic: '',
    date: '',
    duration: '',
    priority: 'MEDIUM',
  });

  if (sessions.length === 0) {
    return (
      <p className="empty-state">
        No study sessions match your current view. Add a session to get started.
      </p>
    );
  }

  function startEditing(session) {
    setEditingId(session.id);
    setDraft({
      subject: session.subject,
      topic: session.topic,
      date: session.date,
      duration: String(session.duration),
      priority: session.priority,
    });
  }

  function handleFieldChange(session, field, value) {
    session[field] = field === 'duration' ? Number(value) : value;
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmitEdit(event, session) {
    event.preventDefault();
    onSaveEdit({
      ...session,
      subject: draft.subject,
      topic: draft.topic,
      date: draft.date,
      duration: Number(draft.duration),
      priority: draft.priority,
      status: 'PENDING',
    });
    setEditingId(null);
  }

  function handleCancelEdit() {
    setEditingId(null);
  }

  return (
    <ul className="session-list" aria-label="Study sessions">
      {sessions.map((session) => {
        const isCompleted = session.status === 'COMPLETED';
        const isEditing = editingId === session.id;

        return (
          <li
            key={session.id}
            className={`session-item ${isCompleted ? 'session-item--completed' : ''}`}
          >
            {isEditing ? (
              <form
                className="edit-session-form"
                onSubmit={(event) => handleSubmitEdit(event, session)}
              >
                <div className="edit-session-grid">
                  <div className="form-field">
                    <label htmlFor={`edit-subject-${session.id}`}>Subject</label>
                    <input
                      id={`edit-subject-${session.id}`}
                      type="text"
                      value={draft.subject}
                      onChange={(e) =>
                        handleFieldChange(session, 'subject', e.target.value)
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor={`edit-topic-${session.id}`}>Topic</label>
                    <input
                      id={`edit-topic-${session.id}`}
                      type="text"
                      value={draft.topic}
                      onChange={(e) =>
                        handleFieldChange(session, 'topic', e.target.value)
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor={`edit-date-${session.id}`}>Date</label>
                    <input
                      id={`edit-date-${session.id}`}
                      type="date"
                      value={draft.date}
                      onChange={(e) =>
                        handleFieldChange(session, 'date', e.target.value)
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor={`edit-duration-${session.id}`}>Duration (min)</label>
                    <input
                      id={`edit-duration-${session.id}`}
                      type="text"
                      value={draft.duration}
                      onChange={(e) =>
                        handleFieldChange(session, 'duration', e.target.value)
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor={`edit-priority-${session.id}`}>Priority</label>
                    <select
                      id={`edit-priority-${session.id}`}
                      value={draft.priority}
                      onChange={(e) =>
                        handleFieldChange(session, 'priority', e.target.value)
                      }
                    >
                      {VALID_PRIORITIES.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="session-item__actions">
                  <button type="submit" className="btn btn-primary">
                    Save
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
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
                  </p>
                </div>

                <div className="session-item__actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => startEditing(session)}
                  >
                    Edit
                  </button>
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
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
