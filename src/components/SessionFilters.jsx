export function SessionFilters({ subjects, filters, onFilterChange }) {
  return (
    <div className="filters-bar" role="region" aria-label="Session filters">
      <div className="filter-group">
        <label htmlFor="filter-subject">Subject</label>
        <select
          id="filter-subject"
          value={filters.subject}
          onChange={(e) =>
            onFilterChange({ ...filters, subject: e.target.value })
          }
        >
          <option value="ALL">All Subjects</option>
          {subjects.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-status">Status</label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(e) =>
            onFilterChange({ ...filters, status: e.target.value })
          }
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>
    </div>
  );
}
