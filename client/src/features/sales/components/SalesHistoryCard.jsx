import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import Can from '@/components/ui/Can';
import {
  DataCard,
  DataCardHeader,
  DataCardGrid,
  DataCardRow,
  DataCardActions,
} from '@/components/ui/DataCard';

export default function SalesHistoryCard({
  sale,
  formatCurrency,
  getSaleItemsSummary,
  getItemCount,
  getTotalQuantity,
  openEditModal,
  onDelete,
  navigate,
}) {
  const isDueOrPartial =
    sale.paymentStatus === 'Due' || sale.paymentStatus === 'Partial';
  const badgeTone =
    sale.paymentStatus === 'Paid'
      ? 'green'
      : sale.paymentStatus === 'Partial'
        ? 'yellow'
        : 'red';

  return (
    <DataCard>
      <DataCardHeader
        title={`Invoice #${sale._id.slice(-6).toUpperCase()}`}
        subtitle={new Date(sale.createdAt).toLocaleDateString('en-GB')}
        badge={sale.paymentStatus}
        badgeTone={badgeTone}
        onBadgeClick={() =>
          isDueOrPartial &&
          navigate('/due-collection', { state: { saleId: sale._id } })
        }
      />

      <div className="mb-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
        <p className="font-medium text-gray-800">Items</p>
        <p className="mt-1 text-xs leading-5 text-gray-600">
          {getSaleItemsSummary(sale)}
        </p>
      </div>

      <DataCardGrid>
        <DataCardRow label="Customer" value={sale.customerName || 'Walk-in'} />
        <DataCardRow label="Phone" value={sale.customerPhone || '-'} />
        <DataCardRow label="Customer ID" value={sale.customerId || 'WALK-IN'} />
        <DataCardRow label="Item Count" value={sale.itemCount || getItemCount(sale)} />
        <DataCardRow label="Total Qty" value={sale.totalQuantity || getTotalQuantity(sale)} />
        <DataCardRow label="Total" value={formatCurrency(sale.totalAmount)} valueClassName="font-bold text-gray-900" />
        <DataCardRow label="Paid" value={formatCurrency(sale.paidAmount)} valueClassName="font-bold text-green-700" />
        <DataCardRow label="Due" value={formatCurrency(sale.dueAmount)} valueClassName="font-bold text-red-600" />
      </DataCardGrid>

      <DataCardActions>
        <Can permission="returns.create">
          {!sale.isReturned && (
            <Link
              to={`/sale-return/${sale._id}`}
              className="flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600 transition hover:bg-orange-100 active:scale-[0.98]"
            >
              <RotateCcw size={13} /> Return
            </Link>
          )}
          {sale.isReturned && (
            <span className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-400">
              Returned
            </span>
          )}
        </Can>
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
          className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98]"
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
      </DataCardActions>
    </DataCard>
  );
}
