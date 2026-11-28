export default function EditSummaryCards({
  itemCount,
  total,
  due,
  formatCurrency,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm text-gray-500">Total Items</p>
        <h4 className="mt-1 text-2xl font-bold text-gray-800">{itemCount}</h4>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm text-gray-500">Total Amount</p>
        <h4 className="mt-1 text-2xl font-bold text-gray-800">
          {formatCurrency(total)}
        </h4>
      </div>

      <div
        className={`rounded-2xl border p-4 ${due > 0 ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}
      >
        <p className="text-sm text-gray-500">Due Amount</p>
        <h4
          className={`mt-1 text-2xl font-bold ${due > 0 ? 'text-red-600' : 'text-green-600'}`}
        >
          {formatCurrency(due)}
        </h4>
      </div>
    </div>
  );
}
