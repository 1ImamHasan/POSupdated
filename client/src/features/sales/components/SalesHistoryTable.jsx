import { Link } from 'react-router-dom';
import Can from '@/components/ui/Can';
import DataTable, { Td } from '@/components/ui/DataTable';

const COLUMNS = [
  'Invoice', 'Customer', 'Phone', 'Items', 'Item Count',
  'Qty', 'Total', 'Paid', 'Due', 'Method', 'Status', 'Date', 'Action',
];

export default function SalesHistoryTable({
  sales, formatCurrency, getSaleItemsSummary,
  getItemCount, getTotalQuantity, openEditModal, onDelete, navigate,
}) {
  return (
    <DataTable columns={COLUMNS}>
      {sales.map(sale => {
        const isDueOrPartial =
          sale.paymentStatus === 'Due' || sale.paymentStatus === 'Partial';
        return (
          <tr key={sale._id} className="hover:bg-gray-50">
            <Td className="font-medium">#{sale._id.slice(-6).toUpperCase()}</Td>
            <Td>{sale.customerName}</Td>
            <Td>{sale.customerPhone || '-'}</Td>
            <Td className="max-w-xs">
              <div className="line-clamp-2 text-gray-600">{getSaleItemsSummary(sale)}</div>
            </Td>
            <Td>{sale.itemCount || getItemCount(sale)}</Td>
            <Td>{sale.totalQuantity || getTotalQuantity(sale)}</Td>
            <Td className="font-medium">{formatCurrency(sale.totalAmount)}</Td>
            <Td className="text-green-700">{formatCurrency(sale.paidAmount)}</Td>
            <Td className="text-red-600">{formatCurrency(sale.dueAmount)}</Td>
            <Td>{sale.paymentMethod}</Td>
            <Td>
              <span
                onClick={() => isDueOrPartial && navigate('/due-collection', { state: { saleId: sale._id } })}
                title={isDueOrPartial ? 'Collect Due' : 'Already Paid'}
                className={`rounded-full px-3 py-1 text-xs font-medium ${isDueOrPartial ? 'cursor-pointer hover:opacity-80' : 'cursor-default'} ${
                  sale.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700'
                  : sale.paymentStatus === 'Partial' ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
                }`}
              >
                {sale.paymentStatus}
              </span>
            </Td>
            <Td className="text-gray-500">{new Date(sale.createdAt).toLocaleDateString()}</Td>
            <Td>
              <div className="flex flex-col gap-2">
                <Can permission="sales.edit">
                  <button
                    onClick={() => openEditModal(sale)}
                    disabled={sale.isReturned || Boolean(sale.returnId)}
                    title={sale.isReturned || sale.returnId ? 'Cannot edit sale with existing returns' : ''}
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition active:scale-[0.98] ${
                      sale.isReturned || sale.returnId
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Edit
                  </button>
                </Can>
                <Link
                  to={`/invoice/${sale._id}`}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98]"
                >
                  Invoice
                </Link>
                <Can permission="sales.delete">
                  <button
                    onClick={() => onDelete(sale._id)}
                    disabled={sale.isReturned || Boolean(sale.returnId)}
                    title={sale.isReturned || sale.returnId ? 'Cannot delete sale with existing returns' : ''}
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition active:scale-[0.98] ${
                      sale.isReturned || sale.returnId
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    Delete
                  </button>
                </Can>
              </div>
            </Td>
          </tr>
        );
      })}
    </DataTable>
  );
}
