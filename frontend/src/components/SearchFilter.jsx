function SearchFilter({
  searchTerm,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onClearFilters,
}) {
  const hasActiveFilters = Boolean(searchTerm.trim() || statusFilter);

  return (
    <div className="search-filter-bar" role="search" aria-label="Filter users">
      <div className="search-input-wrap">
        <label htmlFor="user-search-input" className="sr-only">
          Search by full name or email
        </label>
        <input
          id="user-search-input"
          type="search"
          className="form-control"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by full name or email..."
        />
      </div>

      <div className="status-filter-wrap">
        <label htmlFor="user-status-filter" className="sr-only">
          Filter by account status
        </label>
        <select
          id="user-status-filter"
          className="form-control"
          value={statusFilter}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="">All Users</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onClearFilters}
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}

export default SearchFilter;
