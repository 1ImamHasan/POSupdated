import { getStockLevel } from '@/features/dashboard/utils/dashboardUtils';

export default function StockRow({ product, threshold = 5 }) {
  const stock = Number(product.stock || 0);
  const level = getStockLevel(stock, threshold);

  const levelStyles = {
    critical: {
      row: 'border-red-100 bg-red-50/40',
      badge: 'bg-red-100 text-red-700',
      text: 'Out of stock',
    },
    low: {
      row: 'border-rose-100 bg-rose-50/40',
      badge: 'bg-rose-100 text-rose-700',
      text: 'Low stock',
    },
    warning: {
      row: 'border-amber-100 bg-amber-50/40',
      badge: 'bg-amber-100 text-amber-700',
      text: 'Running low',
    },
    good: {
      row: 'border-emerald-100 bg-emerald-50/40',
      badge: 'bg-emerald-100 text-emerald-700',
      text: 'Healthy stock',
    },
  };

  const active = levelStyles[level];

  return (
    <div className={`flex items-center justify-between rounded-xl border px-3 py-2 ${active.row}`}>
      <div>
        <p className="text-xs font-semibold text-gray-800">
          {product.name || 'Unnamed Product'}
        </p>
        <p className="mt-0.5 text-[10px] text-gray-500">
          {product.barcode ? `Barcode: ${product.barcode}` : `Category: ${product.category || 'N/A'}`}
        </p>
        <p className="mt-0.5 text-[10px] font-medium text-gray-600">
          {active.text}
        </p>
      </div>
      <span className={`rounded-xl px-2 py-0.5 text-[10px] font-bold ${active.badge}`}>
        {stock} left
      </span>
    </div>
  );
}
