export function StudyStreakCard({ streaks }) {
  const formatDays = (count) => `${count} ${count === 1 ? 'day' : 'days'}`;

  return (
    <section className="streak-banner" aria-label="Study streak tracker">
      <div className="streak-banner__item">
        <span className="summary-card__label">Current Streak</span>
        <strong className="streak-banner__value" data-testid="streak-current">
          {formatDays(streaks.currentStreak)}
        </strong>
      </div>
      <div className="streak-banner__item">
        <span className="summary-card__label">Longest Streak</span>
        <strong className="streak-banner__value" data-testid="streak-longest">
          {formatDays(streaks.longestStreak)}
        </strong>
      </div>
    </section>
  );
}
