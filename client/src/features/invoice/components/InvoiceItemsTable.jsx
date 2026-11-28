export default function InvoiceItemsTable({ items, formatCurrency, showProfit }) {
  return (
    <div className="mt-8 overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100 print:bg-gray-100 text-left text-gray-700">
            <th className="border border-gray-300 px-3 py-2 font-semibold">#</th>
            <th className="border border-gray-300 px-3 py-2 font-semibold">Product</th>
            <th className="border border-gray-300 px-3 py-2 font-semibold text-center">Qty</th>
            <th className="border border-gray-300 px-3 py-2 font-semibold text-right">Unit Price</th>
            <th className="border border-gray-300 px-3 py-2 font-semibold text-right">Total</th>
            {showProfit && (
              <th className="border border-gray-300 px-3 py-2 font-semibold text-right no-print">
                Profit
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={showProfit ? 6 : 5}
                className="border border-gray-300 px-4 py-6 text-center text-gray-500">
                No invoice items found.
              </td>
            </tr>
          ) : (
            items.map((item, index) => (
              <tr key={`${item.product || index}-${index}`}
                className="text-gray-700 even:bg-gray-50 print:even:bg-gray-50">
                <td className="border border-gray-300 px-3 py-2">{index + 1}</td>
                <td className="border border-gray-300 px-3 py-2 font-medium">
                  {item.productName || 'Product'}
                </td>
                <td className="border border-gray-300 px-3 py-2 text-center">
                  {Number(item.quantity || 0)}
                </td>
                <td className="border border-gray-300 px-3 py-2 text-right">
                  {formatCurrency(item.unitPrice)}
                </td>
                <td className="border border-gray-300 px-3 py-2 text-right font-semibold">
                  {formatCurrency(item.lineTotal)}
                </td>
                {showProfit && (
                  <td className={`border border-gray-300 px-3 py-2 text-right font-medium no-print ${
                    Number(item.lineProfit || 0) >= 0 ? 'text-green-700' : 'text-red-600'
                  }`}>
                    {formatCurrency(item.lineProfit)}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
