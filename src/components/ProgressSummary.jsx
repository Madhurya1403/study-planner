export function ProgressSummary({ summary }) {
  return (
    <section className="summary-grid" aria-label="Progress summary">
      <div className="summary-card">
        <span className="summary-card__label">Total Sessions</span>
        <strong className="summary-card__value" data-testid="summary-total">
          {summary.totalSessions}
        </strong>
      </div>
      <div className="summary-card">
        <span className="summary-card__label">Completed</span>
        <strong className="summary-card__value" data-testid="summary-completed">
          {summary.completedSessions}
        </strong>
      </div>
      <div className="summary-card">
        <span className="summary-card__label">Pending</span>
        <strong className="summary-card__value" data-testid="summary-pending">
          {summary.pendingSessions}
        </strong>
      </div>
      <div className="summary-card">
        <span className="summary-card__label">Completed Minutes</span>
        <strong className="summary-card__value" data-testid="summary-minutes">
          {summary.completedMinutes} min
        </strong>
      </div>
    </section>
  );
}
