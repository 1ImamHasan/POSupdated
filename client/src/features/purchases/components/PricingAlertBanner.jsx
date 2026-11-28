import { AlertTriangle, Info, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/utils/format';

// Renders Pricing Safety Assistant alerts after a successful purchase.
// Pure display component — all profit/margin numbers come from the
// server (purchaseService.js -> pricingHelper.js). This component
// never calculates anything itself.
export default function PricingAlertBanner({ alerts, onUpdateSalePrice, onDismiss }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {alerts.map(alert => {
        const isWarning = alert.type === 'warning';
        return (
          <div
            key={alert.product}
            className={`rounded-xl border p-3 ${
              isWarning
                ? 'border-amber-200 bg-amber-50'
                : 'border-blue-200 bg-blue-50'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span className={isWarning ? 'text-amber-500' : 'text-blue-500'}>
                {isWarning ? <AlertTriangle size={18} /> : <Info size={18} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  {alert.productName}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                  {alert.message}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Latest cost: <span className="font-medium">{formatCurrency(alert.cost)}</span>
                  <span className="mx-1.5 text-gray-300">|</span>
                  Current sale price: <span className="font-medium">{formatCurrency(alert.salePrice)}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSalePrice(alert)}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm ring-1 ring-gray-200 transition hover:bg-gray-50"
              >
                <TrendingUp size={13} />
                Update Sale Price
              </button>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={onDismiss}
        className="w-full rounded-xl border border-gray-200 bg-white py-2 text-xs font-medium text-gray-500 transition hover:bg-gray-50"
      >
        Continue to Purchase History
      </button>
    </div>
  );
}
