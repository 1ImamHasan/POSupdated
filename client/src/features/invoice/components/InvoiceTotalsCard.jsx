import { Eye, EyeOff } from 'lucide-react';

export default function InvoiceTotalsCard({
  subtotalAmount, totalAmount, paidAmount, dueAmount, grossProfit,
  discountType, discountValue, discountAmount,
  paymentStatus, formatCurrency, showProfit, setShowProfit,
}) {
  const hasDue      = Number(dueAmount) > 0;
  const hasDiscount = discountType && discountType !== 'none' && Number(discountAmount) > 0;
  const subtotal    = subtotalAmount || totalAmount;

  return (
    <div className="mt-8 flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={() => setShowProfit(p => !p)}
        className="no-print flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-50 transition-colors"
      >
        {showProfit ? <EyeOff size={14} /> : <Eye size={14} />}
        {showProfit ? 'Hide Profit' : 'Show Profit'}
      </button>

      <div className="w-full max-w-sm">
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr>
              <td className="border border-gray-300 px-3 py-2 text-gray-600">Subtotal</td>
              <td className="border border-gray-300 px-3 py-2 text-right font-medium">
                {formatCurrency(subtotal)}
              </td>
            </tr>

            {hasDiscount && (
              <tr className="text-green-700">
                <td className="border border-gray-300 px-3 py-2">
                  Discount
                  <span className="ml-1 text-xs text-gray-400">
                    ({discountType === 'percentage' ? `${discountValue}%` : 'Fixed'})
                  </span>
                </td>
                <td className="border border-gray-300 px-3 py-2 text-right font-medium">
                  - {formatCurrency(discountAmount)}
                </td>
              </tr>
            )}

            {hasDiscount && (
              <tr className="font-semibold text-gray-800">
                <td className="border border-gray-300 px-3 py-2">Total</td>
                <td className="border border-gray-300 px-3 py-2 text-right">
                  {formatCurrency(totalAmount)}
                </td>
              </tr>
            )}

            <tr className="text-green-700">
              <td className="border border-gray-300 px-3 py-2">Paid Amount</td>
              <td className="border border-gray-300 px-3 py-2 text-right font-medium">
                {formatCurrency(paidAmount)}
              </td>
            </tr>

            {hasDue && (
              <tr className="text-red-600">
                <td className="border border-gray-300 px-3 py-2">Due Amount</td>
                <td className="border border-gray-300 px-3 py-2 text-right font-medium">
                  {formatCurrency(dueAmount)}
                </td>
              </tr>
            )}

            {showProfit && (
              <tr className="no-print">
                <td className="border border-gray-300 px-3 py-2 text-gray-600">Gross Profit</td>
                <td className={`border border-gray-300 px-3 py-2 text-right font-medium ${
                  grossProfit >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(grossProfit)}
                </td>
              </tr>
            )}

            <tr className="bg-gray-100 font-bold text-gray-900">
              <td className="border border-gray-300 px-3 py-2">Payment Status</td>
              <td className="border border-gray-300 px-3 py-2 text-right">{paymentStatus}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
