import { useState, useEffect } from 'react';
import SalesHistoryCard from './SalesHistoryCard';
import SalesHistoryTable from './SalesHistoryTable';
import { TableLoading, TableEmpty } from '@/components/ui/TableStates';

const PAGE_SIZE = 15;

export default function SalesHistoryList({
  sales, loading, error: _error, editingSale: _editingSale,
  formatCurrency, getSaleItemsSummary, getItemCount, getTotalQuantity,
  openEditModal, onDelete, navigate,
}) {
  const [page, setPage] = useState(1);
  const firstId = sales[0]?._id;
  useEffect(() => { setPage(1); }, [sales.length, firstId]);

  if (loading) return <TableLoading rows={8} cols={5} />;
  if (sales.length === 0)
    return (
      <TableEmpty
        title="No sales history found"
        subtitle="Once you create a sale, it will appear here."
      />
    );

  const totalPages = Math.ceil(sales.length / PAGE_SIZE);
  const paginated  = sales.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const sharedProps = {
    formatCurrency, getSaleItemsSummary, getItemCount,
    getTotalQuantity, openEditModal, onDelete, navigate,
  };

  return (
    <div className="w-full space-y-3">
      <div className="block space-y-4 lg:hidden">
        {paginated.map(sale => (
          <SalesHistoryCard key={sale._id} sale={sale} {...sharedProps} />
        ))}
      </div>
      <SalesHistoryTable sales={paginated} {...sharedProps} />
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-xs text-gray-500">
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, sales.length)} of {sales.length}
          </p>
          <div className="flex gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98] disabled:opacity-40">
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition active:scale-[0.98] ${p === page ? 'bg-blue-600 text-white' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 active:scale-[0.98] disabled:opacity-40">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
