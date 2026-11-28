import { formatCurrency } from '@/utils/format';

export default function ReturnItemRow({ item, returnType, quantity, onUpdateQty }) {
  const returnQty  = Number(quantity) || 0;
  const lineReturn = returnQty * item.unitPrice;

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 p-3">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{item.productName}</p>
        <p className="text-xs text-gray-400">{formatCurrency(item.unitPrice)} x {item.quantity} sold</p>
      </div>
      {returnType === 'full' ? (
        <div className="text-right">
          <p className="text-sm font-semibold text-gray-700">Qty: {item.quantity}</p>
          <p className="text-xs text-red-600">{formatCurrency(item.lineTotal)}</p>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <input type="number" min="0" max={item.quantity} value={quantity}
            onChange={e => onUpdateQty(item.product, e.target.value)} placeholder="0"
            className="w-16 rounded-lg border border-gray-200 px-2 py-1.5 text-center text-sm focus:border-blue-400 focus:outline-none"
          />
          {lineReturn > 0 && (
            <span className="text-xs font-semibold text-red-600 w-16 text-right">
              -{formatCurrency(lineReturn)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
