import { Tag } from 'lucide-react';

export default function DiscountPanel({
  discountType, discountValue,
  discountAmount, subtotalAmount,
  handleDiscountTypeChange, setDiscountValue,
}) {
  if (subtotalAmount === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 space-y-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
        <Tag size={13} /> Discount
      </div>

      <div className="flex gap-1.5">
        {['none', 'fixed', 'percentage'].map(type => (
          <button
            key={type}
            type="button"
            onClick={() => handleDiscountTypeChange(type)}
            className={`flex-1 rounded-lg border py-1.5 text-[11px] font-semibold transition
              ${discountType === type
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'
              }`}
          >
            {type === 'none' ? 'None' : type === 'fixed' ? 'Fixed ৳' : 'Percent %'}
          </button>
        ))}
      </div>

      {discountType !== 'none' && (
        <div className="relative">
          <input
            type="number"
            min="0"
            max={discountType === 'percentage' ? 100 : undefined}
            value={discountValue}
            onChange={e => setDiscountValue(e.target.value)}
            placeholder={discountType === 'fixed' ? 'Amount in ৳' : 'Percent 0-100'}
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
          {discountAmount > 0 && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-green-600">
              -৳{discountAmount.toLocaleString()}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
