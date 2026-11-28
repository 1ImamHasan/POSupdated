import { useNavigate } from 'react-router-dom';
import { getDueTone, formatDate } from '@/features/due/utils/dueUtils';
import { formatCurrency } from '@/utils/format';

export default function DueReportCard({ customers }) {
  const navigate = useNavigate();

  return (
    <div className="space-y-3 lg:hidden">
      {customers.map(customer => (
        <div
          key={`${customer.customerId}-${customer.customerPhone}`}
          onClick={() => navigate(`/customers/${customer.customerMongoId || customer.customerId}`)}
          className="cursor-pointer rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition hover:border-blue-200 hover:shadow-md active:scale-[0.99]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-gray-800">{customer.customerName}</h4>
              <p className="text-xs text-gray-500">{customer.customerId} · {customer.customerPhone}</p>
            </div>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getDueTone(customer.totalDue)}`}>
              {formatCurrency(customer.totalDue)}
            </span>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-gray-600">
            <div>
              <p className="text-gray-400">Sales</p>
              <p className="font-medium">{customer.totalSalesCount}</p>
            </div>
            <div>
              <p className="text-gray-400">Paid</p>
              <p className="font-medium text-green-700">{formatCurrency(customer.totalPaid)}</p>
            </div>
            <div>
              <p className="text-gray-400">Last Sale</p>
              <p className="font-medium">{formatDate(customer.lastSaleDate)}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
