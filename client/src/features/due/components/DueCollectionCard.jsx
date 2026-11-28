import { Link } from 'react-router-dom';
import { formatCurrency } from '@/utils/format';
import { getProductSummary } from '@/utils/saleUtils';

export default function DueCollectionCard({
  dueSales,
  collectionAmounts,
  onAmountChange,
  onCollect,
  submittingId,
}) {
  return (
    <div className="space-y-3 lg:hidden">
      {dueSales.map(sale => (
        <div
          key={sale._id}
          className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-start justify-between gap-2 border-b pb-2 mb-3">
            <div>
              {sale.customer ? (
                <Link
                  to={`/customers/${sale.customer}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  {sale.customerName}
                </Link>
              ) : (
                <h4 className="font-semibold text-gray-800">
                  {sale.customerName}
                </h4>
              )}
              <p className="text-xs text-gray-500 mt-0.5">
                {getProductSummary(sale)}
              </p>
              <Link
                to={`/invoice/${sale._id}`}
                className="text-xs text-blue-500 hover:underline"
              >
                #{sale._id.slice(-6).toUpperCase()}
              </Link>
            </div>
            <span
              className={`rounded-full px-2 py-1 text-[10px] font-bold ${
                sale.paymentStatus === 'Partial'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {sale.paymentStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-y-2 text-sm mb-3">
            <span className="text-gray-500">Total:</span>
            <span className="text-right font-medium">
              {formatCurrency(sale.totalAmount)}
            </span>
            <span className="text-gray-500">Paid:</span>
            <span className="text-right font-medium text-green-700">
              {formatCurrency(sale.paidAmount)}
            </span>
            <span className="text-gray-500">Due:</span>
            <span className="text-right font-bold text-red-600">
              {formatCurrency(sale.dueAmount)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max={sale.dueAmount}
              value={collectionAmounts[sale._id] || ''}
              onChange={e => onAmountChange(sale._id, e.target.value)}
              placeholder={`Max ৳${sale.dueAmount}`}
              className="flex-1 rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="button"
              onClick={() => onCollect(sale)}
              disabled={submittingId === sale._id}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
            >
              {submittingId === sale._id ? 'Saving...' : 'Collect'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
