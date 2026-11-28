import { Link } from 'react-router-dom';
import DataTable, { Td } from '@/components/ui/DataTable';
import { formatCurrency } from '@/utils/format';
import { getProductSummary } from '@/utils/saleUtils';

const COLUMNS = [
  'Invoice',
  'Customer',
  'Items',
  'Total',
  'Paid',
  'Due',
  'Status',
  'Amount',
  'Action',
];

export default function DueCollectionTableDesktop({
  dueSales,
  collectionAmounts,
  onAmountChange,
  onCollect,
  submittingId,
}) {
  return (
    <DataTable columns={COLUMNS}>
      {dueSales.map(sale => (
        <tr key={sale._id} className="hover:bg-gray-50">
          <Td>
            <Link
              to={`/invoice/${sale._id}`}
              className="font-mono text-xs text-blue-600 hover:underline"
            >
              #{sale._id.slice(-6).toUpperCase()}
            </Link>
          </Td>
          <Td>
            {sale.customer ? (
              <Link
                to={`/customers/${sale.customer}`}
                className="font-medium text-blue-600 hover:underline"
              >
                {sale.customerName}
              </Link>
            ) : (
              <span className="font-medium text-gray-800">
                {sale.customerName}
              </span>
            )}
          </Td>
          <Td className="text-gray-600 max-w-xs">
            <p className="line-clamp-1">{getProductSummary(sale)}</p>
          </Td>
          <Td>{formatCurrency(sale.totalAmount)}</Td>
          <Td className="text-green-700">{formatCurrency(sale.paidAmount)}</Td>
          <Td className="font-semibold text-red-600">
            {formatCurrency(sale.dueAmount)}
          </Td>
          <Td>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                sale.paymentStatus === 'Partial'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              {sale.paymentStatus}
            </span>
          </Td>
          <Td>
            <input
              type="number"
              min="0"
              max={sale.dueAmount}
              value={collectionAmounts[sale._id] || ''}
              onChange={e => onAmountChange(sale._id, e.target.value)}
              placeholder={`Max ৳${sale.dueAmount}`}
              className="w-32 rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-1.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </Td>
          <Td>
            <button
              type="button"
              onClick={() => onCollect(sale)}
              disabled={submittingId === sale._id}
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-60"
            >
              {submittingId === sale._id ? 'Saving...' : 'Collect'}
            </button>
          </Td>
        </tr>
      ))}
    </DataTable>
  );
}
