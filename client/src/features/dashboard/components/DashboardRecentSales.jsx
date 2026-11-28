import { Link } from 'react-router-dom';
import SaleRow from './SaleRow';

export default function DashboardRecentSales({ recentSales, formatCurrency }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Recent Sales</h3>
          <p className="text-[11px] text-gray-500">Last {recentSales.length} transactions</p>
        </div>
        <Link
          to="/sales-history"
          className="text-xs font-medium text-blue-600 transition hover:underline"
        >
          View All →
        </Link>
      </div>

      <div className="space-y-2">
        {recentSales.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-200 py-3 text-center text-xs text-gray-500">
            No sales data available yet.
          </p>
        ) : (
          recentSales.map((sale, index) => (
            <SaleRow
              key={sale._id || index}
              sale={sale}
              formatCurrency={formatCurrency}
            />
          ))
        )}
      </div>
    </div>
  );
}
