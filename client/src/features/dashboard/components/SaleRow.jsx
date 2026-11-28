import { Link } from 'react-router-dom';

export default function SaleRow({ sale, formatCurrency }) {
  const dueAmount = Number(sale.dueAmount || 0);
  const isDue = dueAmount > 0;
  const dateStr = sale.date || sale.createdAt;

  return (
    <Link
      to={`/invoice/${sale._id}`}
      className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/60 px-3 py-2 transition hover:bg-gray-100 active:scale-[0.99]"
    >
      <div>
        <p className="text-xs font-semibold text-gray-800">
          {sale.customerName || 'Walk-in Customer'}
        </p>
        <p className="mt-0.5 text-[10px] text-gray-500">
          {dateStr ? new Date(dateStr).toLocaleDateString('en-BD') : 'No date'}
        </p>
      </div>

      <div className="text-right">
        <p className="text-xs font-bold text-gray-900">
          {formatCurrency(sale.totalAmount)}
        </p>
        <span
          className={`mt-1 inline-block rounded-xl px-2 py-0.5 text-[10px] font-bold ${
            isDue
              ? 'bg-rose-50 text-rose-600'
              : 'bg-emerald-50 text-emerald-600'
          }`}
        >
          {isDue ? `Due: ${formatCurrency(dueAmount)}` : 'Paid'}
        </span>
      </div>
    </Link>
  );
}
