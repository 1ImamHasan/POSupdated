export default function InvoiceInfoCards({
  customerId,
  customerName,
  customerPhone,
  itemCount,
  totalQuantity,
  paymentMethod,
  paymentStatus,
  getStatusClasses,
}) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Customer Info
        </h2>

        <div className="space-y-2 text-sm text-gray-800">
          <p>
            <span className="font-medium">Customer ID:</span>{' '}
            {customerId === 'WALK-IN' ? (
              <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">Walk-in</span>
            ) : customerId}
          </p>
          <p>
            <span className="font-medium">Name:</span> {customerName}
          </p>
          <p>
            <span className="font-medium">Phone:</span> {customerPhone === '-' ? <span className="text-gray-400">N/A</span> : customerPhone}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
          Sale Info
        </h2>

        <div className="space-y-2 text-sm text-gray-800">
          <p>
            <span className="font-medium">Item Count:</span> {itemCount}
          </p>
          <p>
            <span className="font-medium">Total Quantity:</span> {totalQuantity}
          </p>
          <p>
            <span className="font-medium">Payment Method:</span> {paymentMethod}
          </p>
          <p>
            <span className="font-medium">Status:</span>{' '}
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(
                paymentStatus
              )}`}
            >
              {paymentStatus}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
