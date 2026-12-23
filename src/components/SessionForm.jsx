import { useState } from 'react';
import { getTodayDateString } from '../utils/dateUtils.js';
import { VALID_PRIORITIES, validateSessionInput } from '../utils/sessionValidation.js';

export function SessionForm({ onAddSession }) {
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(() => getTodayDateString());
  const [duration, setDuration] = useState('45');
  const [priority, setPriority] = useState('MEDIUM');
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const result = validateSessionInput({
      subject,
      topic,
      date,
      duration,
      priority,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    onAddSession(result.value);
    setSubject('');
    setTopic('');
    setDate(getTodayDateString());
    setDuration('45');
    setPriority('MEDIUM');
    setErrors({});
  }

  return (
    <section className="card" aria-labelledby="add-session-heading">
      <h2 id="add-session-heading">Plan a Study Session</h2>
      <form className="session-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="session-subject">Subject</label>
          <input
            id="session-subject"
            name="subject"
            type="text"
            placeholder="e.g., Linear Algebra"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          {errors.subject && (
            <p className="field-error" role="alert">
              {errors.subject}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="session-topic">Topic</label>
          <input
            id="session-topic"
            name="topic"
            type="text"
            placeholder="e.g., Eigenvalues & Eigenvectors"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          {errors.topic && (
            <p className="field-error" role="alert">
              {errors.topic}
            </p>
          )}
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="session-date">Date</label>
            <input
              id="session-date"
              name="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {errors.date && (
              <p className="field-error" role="alert">
                {errors.date}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="session-duration">Duration (min)</label>
            <input
              id="session-duration"
              name="duration"
              type="number"
              min="1"
              max="480"
              step="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
            {errors.duration && (
              <p className="field-error" role="alert">
                {errors.duration}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="session-priority">Priority</label>
            <select
              id="session-priority"
              name="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              {VALID_PRIORITIES.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
            {errors.priority && (
              <p className="field-error" role="alert">
                {errors.priority}
              </p>
            )}
          </div>
        </div>

        <button type="submit" className="btn btn-primary">
          Add Session
        </button>
      </form>
    </section>
  );
}
