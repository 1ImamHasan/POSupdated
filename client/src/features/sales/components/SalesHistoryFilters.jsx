export default function SalesHistoryFilters({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onClear,
}) {
  const hasFilters = search || statusFilter !== 'all';

  const statuses = [
    { value: 'all', label: 'All' },
    { value: 'Paid', label: 'Paid' },
    { value: 'Partial', label: 'Partial' },
    { value: 'Due', label: 'Due' },
  ];

  return (
    <div className="space-y-3 mb-4">
      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by customer, invoice..."
        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
      />

      {/* Status filter buttons */}
      <div className="flex flex-wrap gap-2">
        {statuses.map(s => (
          <button
            key={s.value}
            type="button"
            onClick={() => setStatusFilter(s.value)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              statusFilter === s.value
                ? s.value === 'Paid'
                  ? 'bg-green-600 text-white'
                  : s.value === 'Partial'
                    ? 'bg-yellow-500 text-white'
                    : s.value === 'Due'
                      ? 'bg-red-600 text-white'
                      : 'bg-blue-600 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s.label}
          </button>
        ))}

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
