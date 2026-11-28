import { Trash2 } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import ProductCombobox from '@/features/sales/components/ProductCombobox';

export default function PurchaseItemRow({ item, index, products, onUpdate, onRemove, showRemove }) {
  const lineTotal = (Number(item.quantity) || 0) * (Number(item.purchasePrice) || 0);

  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-500">Item {index + 1}</span>
        {showRemove && (
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="rounded-lg p-1 text-red-400 hover:bg-red-50 hover:text-red-600 transition"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <ProductCombobox
        products={products}
        selectedProductId={item.product}
        setSelectedProductId={productId => onUpdate(index, 'product', productId)}
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-gray-400">Quantity</label>
          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={e => onUpdate(index, 'quantity', e.target.value)}
            placeholder="Qty"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-[10px] text-gray-400">Purchase Price</label>
          <input
            type="number"
            min="0"
            value={item.purchasePrice}
            onChange={e => onUpdate(index, 'purchasePrice', e.target.value)}
            placeholder="Price"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
      </div>

      {lineTotal > 0 && (
        <div className="text-right text-xs font-semibold text-blue-700">
          Line Total: {formatCurrency(lineTotal)}
        </div>
      )}
    </div>
  );
}
