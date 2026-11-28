export default function DueCollectionFilters({
  search,
  setSearch,
  amountFilter,
  setAmountFilter,
  onClear,
  hasFilters,
}) {
  const amounts = [
    { value: 'all', label: 'All' },
    { value: '500+', label: '৳500+' },
    { value: '1000+', label: '৳1,000+' },
    { value: '5000+', label: '৳5,000+' },
  ];

  return (
    <div className="space-y-3 mb-4">
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search by customer name or invoice ID..."
        className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
      />

      <div className="flex flex-wrap gap-2">
        {amounts.map(a => (
          <button
            key={a.value}
            type="button"
            onClick={() => setAmountFilter(a.value)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              amountFilter === a.value
                ? 'bg-blue-600 text-white'
                : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {a.label}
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
