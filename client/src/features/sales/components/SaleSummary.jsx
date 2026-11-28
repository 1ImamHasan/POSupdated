import { CheckCircle } from 'lucide-react';

export default function SaleSummary({
  totalItems, cartTotal, subtotalAmount,
  discountAmount, calculatedDue,
}) {
  if (cartTotal === 0 && subtotalAmount === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 space-y-2">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl border border-gray-100 bg-white px-2 py-2">
          <p className="text-[10px] font-medium text-gray-500">Items</p>
          <h4 className="mt-0.5 text-base font-bold text-gray-800">{totalItems}</h4>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-2 py-2">
          <p className="text-[10px] font-medium text-gray-500">Subtotal</p>
          <h4 className="mt-0.5 text-base font-bold text-gray-800">
            ৳{(subtotalAmount || cartTotal).toLocaleString()}
          </h4>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white px-2 py-2">
          <p className="text-[10px] font-medium text-gray-500">Due</p>
          <h4 className={`mt-0.5 text-base font-bold ${calculatedDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
            ৳{calculatedDue.toLocaleString()}
          </h4>
        </div>
      </div>

      {discountAmount > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-green-100 bg-green-50 px-3 py-1.5 text-xs">
          <span className="text-green-700 font-medium">Discount</span>
          <span className="text-green-700 font-bold">- ৳{discountAmount.toLocaleString()}</span>
        </div>
      )}

      {discountAmount > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs">
          <span className="text-blue-700 font-semibold">Total</span>
          <span className="text-blue-700 font-bold">৳{cartTotal.toLocaleString()}</span>
        </div>
      )}

      {calculatedDue === 0 && (
        <p className="text-center text-xs font-semibold text-green-600">
          <CheckCircle size={14} className="inline mr-1 text-green-600" /> Fully Paid
        </p>
      )}
      {calculatedDue > 0 && (
        <p className="text-center text-xs font-semibold text-red-500">
          ৳{calculatedDue.toLocaleString()} due after payment
        </p>
      )}
    </div>
  );
}
