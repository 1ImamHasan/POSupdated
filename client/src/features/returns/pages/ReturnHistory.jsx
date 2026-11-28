import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import ReturnHistoryTable from '@/features/returns/components/ReturnHistoryTable';
import useReturnHistory from '@/features/returns/hooks/useReturnHistory';
import { formatCurrency } from '@/utils/format';

export default function ReturnHistory() {
  const {
    returns, loading, refreshing, error,
    total, stats, handleRefresh, goToPage, page, totalPages,
  } = useReturnHistory();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Return History"
        subtitle="Sale return records"
        rightNode={<RefreshButton onClick={handleRefresh} loading={refreshing} />}
        actionText="Sales History"
        actionTo="/sales-history"
      />
      <ErrorAlert message={error} onRetry={handleRefresh} />
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard title="Total Returns" value={total} icon="RotateCcw" tone="red" compact />
        <SummaryCard title="Total Returned" value={formatCurrency(stats.totalReturned)} icon="Wallet" tone="red" compact />
      </div>
      <SectionCard title="Return Records">
        <ReturnHistoryTable returns={returns} loading={loading} error={error} />
        {totalPages > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => goToPage(p)}
                className={'rounded-lg px-3 py-1.5 text-xs font-semibold transition ' +
                  (p === page ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}>
                {p}
              </button>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
