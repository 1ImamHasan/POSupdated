export default function DueReportFilters({
  searchTerm,
  setSearchTerm,
  filterType,
  setFilterType,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  resetFilters,
  filteredCount,
}) {
  const filters = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'all', label: 'All Time' },
    { value: 'custom', label: 'Custom' },
  ];

  const hasFilters = searchTerm || filterType !== 'all' || startDate || endDate;

  return (
    <div className="space-y-3">
      {/* Search */}
      <input
        type="text"
        placeholder="Search by ID, name or phone..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
      />

      {/* Filter type buttons */}
      <div className="flex flex-wrap gap-2">
        {filters.map(f => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilterType(f.value)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              filterType === f.value
                ? 'bg-blue-600 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
          >
            Clear
          </button>
        )}
      </div>

      {/* Custom date range */}
      {filterType === 'custom' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400">
        {filteredCount} customer{filteredCount !== 1 ? 's' : ''} found
      </p>
    </div>
  );
}
