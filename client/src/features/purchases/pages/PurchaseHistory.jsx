import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import PurchaseHistoryTable from '@/features/purchases/components/PurchaseHistoryTable';
import usePurchaseHistory from '@/features/purchases/hooks/usePurchaseHistory';
import { formatCurrency } from '@/utils/format';

export default function PurchaseHistory() {
  const {
    purchases, loading, refreshing, error,
    total, stats, handleRefresh, handleDelete, goToPage, page, totalPages,
  } = usePurchaseHistory();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Purchase History"
        subtitle="Stock in records"
        rightNode={<RefreshButton onClick={handleRefresh} loading={refreshing} />}
        actionText="New Purchase"
        actionTo="/add-purchase"
      />

      <ErrorAlert message={error} onRetry={handleRefresh} />

      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          title="Total Purchases"
          value={total}
          icon="ShoppingCart"
          tone="blue"
          compact
        />
        <SummaryCard
          title="Total Spent"
          value={formatCurrency(stats.totalSpent)}
          icon="Wallet"
          tone="red"
          compact
        />
      </div>

      <SectionCard title="Purchase Records">
        <PurchaseHistoryTable
          purchases={purchases}
          loading={loading}
          error={error}
          onDelete={handleDelete}
        />
        {totalPages > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => goToPage(p)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition
                  ${p === page ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
