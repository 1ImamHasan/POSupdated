import { BarChart2 } from 'lucide-react';
import DataTable, { Td } from '@/components/ui/DataTable';

const COLUMNS = [
  '#',
  'Product',
  'Total Qty Sold',
  'Total Sales',
  'Total Profit',
];

export default function ReportsTopProducts({ topProducts, formatCurrency }) {
  if (topProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        
        <p className="text-sm font-medium text-gray-600">No sales data found</p>
        <p className="text-xs text-gray-400 mt-1">Try selecting a different date range</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Mobile Card Layout */}
      <div className="space-y-3 lg:hidden">
        {topProducts.map((item, index) => (
          <div
            key={item.productName}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 border-b pb-2 mb-3">
              <h4 className="font-semibold text-gray-800">
                {item.productName}
              </h4>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                index === 0 ? 'bg-yellow-100 text-yellow-700' :
                index === 1 ? 'bg-gray-100 text-gray-600' :
                index === 2 ? 'bg-orange-100 text-orange-600' :
                'bg-gray-50 text-gray-400'
              }`}>
                #{index + 1}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-y-2 text-sm">
              <span className="text-gray-500">Total Qty Sold:</span>
              <span className="text-right font-medium">{item.totalQty}</span>
              <span className="text-gray-500">Total Sales:</span>
              <span className="text-right font-medium">
                {formatCurrency(item.totalSales)}
              </span>
              <span className="text-gray-500">Gross Profit:</span>
              <span className="text-right font-medium text-green-600">
                {formatCurrency(item.totalProfit)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table Layout */}
      <DataTable columns={COLUMNS}>
        {topProducts.map((item, index) => (
          <tr key={item.productName} className="hover:bg-gray-50">
            <Td>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                index === 0 ? 'bg-yellow-100 text-yellow-700' :
                index === 1 ? 'bg-gray-100 text-gray-600' :
                index === 2 ? 'bg-orange-100 text-orange-600' :
                'bg-gray-50 text-gray-400'
              }`}>#{index + 1}</span>
            </Td>
            <Td className="font-medium">{item.productName}</Td>
            <Td>{item.totalQty}</Td>
            <Td>{formatCurrency(item.totalSales)}</Td>
            <Td className="text-green-600">
              {formatCurrency(item.totalProfit)}
            </Td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
