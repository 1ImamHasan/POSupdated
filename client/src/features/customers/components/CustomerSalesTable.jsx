import { useNavigate } from 'react-router-dom';
import DataTable, { Td } from '@/components/ui/DataTable';

const COLUMNS = [
  'Invoice', 'Date', 'Items', 'Total', 'Paid', 'Due', 'Method', 'Status', 'Profit',
];

export default function CustomerSalesTable({ customerSales, getItemsSummary, formatCurrency }) {
  const navigate = useNavigate();

  return (
    <DataTable columns={COLUMNS}>
      {customerSales.map(sale => (
        <tr
          key={sale._id}
          onClick={() => navigate(`/invoice/${sale._id}`)}
          className="cursor-pointer hover:bg-blue-50"
        >
          <Td className="font-medium">#{sale._id.slice(-6).toUpperCase()}</Td>
          <Td>{new Date(sale.createdAt).toLocaleDateString('en-GB')}</Td>
          <Td>
            <div className="max-w-xs">
              <p className="font-medium text-gray-800">{getItemsSummary(sale)}</p>
              {Array.isArray(sale.items) && sale.items.length > 0 && (
                <div className="mt-1 space-y-1 text-xs text-gray-500">
                  {sale.items.slice(0, 3).map((item, index) => (
                    <p key={index}>{item.productName} × {item.quantity}</p>
                  ))}
                  {sale.items.length > 3 && <p>+{sale.items.length - 3} more</p>}
                </div>
              )}
            </div>
          </Td>
          <Td className="font-medium">{formatCurrency(sale.totalAmount)}</Td>
          <Td className="text-green-700">{formatCurrency(sale.paidAmount)}</Td>
          <Td className="text-red-600">{formatCurrency(sale.dueAmount)}</Td>
          <Td>{sale.paymentMethod}</Td>
          <Td>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${
              sale.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700'
              : sale.paymentStatus === 'Partial' ? 'bg-yellow-100 text-yellow-700'
              : 'bg-red-100 text-red-700'
            }`}>
              {sale.paymentStatus}
            </span>
          </Td>
          <Td className="text-green-600">{formatCurrency(sale.grossProfit)}</Td>
        </tr>
      ))}
    </DataTable>
  );
}
