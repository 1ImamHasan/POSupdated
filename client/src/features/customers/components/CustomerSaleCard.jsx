import { useNavigate } from 'react-router-dom';

export default function CustomerSaleCard({ sale, getItemsSummary, formatCurrency }) {
  const navigate = useNavigate();
  const statusClass =
    sale.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700'
    : sale.paymentStatus === 'Partial' ? 'bg-yellow-100 text-yellow-700'
    : 'bg-red-100 text-red-700';

  return (
    <div
      onClick={() => navigate(`/invoice/${sale._id}`)}
      className="cursor-pointer rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md active:scale-[0.99]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="font-semibold text-gray-800">#{sale._id.slice(-6).toUpperCase()}</h4>
          <p className="text-xs text-gray-500">{new Date(sale.createdAt).toLocaleDateString('en-GB')}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${statusClass}`}>
          {sale.paymentStatus}
        </span>
      </div>

      <div className="mt-3 rounded-lg bg-gray-50 p-3">
        <p className="text-xs font-medium text-gray-700">Items</p>
        <p className="mt-1 text-xs text-gray-600">{getItemsSummary(sale)}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-y-2 text-xs text-gray-700">
        <span>Total:</span>
        <span className="text-right font-medium">{formatCurrency(sale.totalAmount)}</span>
        <span>Paid:</span>
        <span className="text-right text-green-700">{formatCurrency(sale.paidAmount)}</span>
        <span>Due:</span>
        <span className="text-right text-red-600">{formatCurrency(sale.dueAmount)}</span>
      </div>
    </div>
  );
}
