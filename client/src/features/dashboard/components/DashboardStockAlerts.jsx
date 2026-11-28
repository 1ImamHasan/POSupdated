import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import StockRow from './StockRow';

export default function DashboardStockAlerts({ lowStockProducts, threshold = 5 }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Low Stock Alert</h3>
          <p className="text-[11px] text-gray-500">Restock needed soon</p>
        </div>
        <Link
          to="/products"
          className="text-xs font-medium text-blue-600 transition hover:underline"
        >
          View All →
        </Link>
      </div>

      <div className="space-y-2">
        {lowStockProducts.length === 0 ? (
          <div className="flex h-24 items-center justify-center rounded-xl border border-green-100 bg-green-50">
            <p className="text-xs font-medium text-green-700">
              <CheckCircle size={14} className="text-green-600 mr-1 inline" /> All products are at a safe stock level.
            </p>
          </div>
        ) : (
          <>
            {lowStockProducts.slice(0, 5).map((product, index) => (
              <StockRow key={product._id || index} product={product} threshold={threshold} />
            ))}
            {lowStockProducts.length > 5 && (
              <Link
                to="/products"
                className="block pt-1 text-center text-[10px] font-medium text-blue-600 hover:underline"
              >
                +{lowStockProducts.length - 5} more low stock products →
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
