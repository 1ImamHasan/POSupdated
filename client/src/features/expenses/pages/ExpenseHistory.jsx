import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import ErrorAlert from '@/components/ui/ErrorAlert';
import ExpenseSummaryCards from '@/features/expenses/components/ExpenseSummaryCards';
import Pagination from '@/components/ui/Pagination';
import ExpenseHistoryTable from '@/features/expenses/components/ExpenseHistoryTable';
import ExpenseDetailModal from '@/features/expenses/components/ExpenseDetailModal';
import useExpenseHistory from '@/features/expenses/hooks/useExpenseHistory';
import { formatDate } from '@/utils/format';

export default function ExpenseHistory() {
  const [viewId, setViewId] = useState(null);

  const {
    expenses, loading, error, refreshing,
    page, setPage, totalPages, total,
    search, setSearch, categoryFilter, setCategoryFilter, clearFilters,
    categories, totalExpenseAmount, totalRecords,
    handleDelete, handleRefresh,
  } = useExpenseHistory();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Expense History"
        subtitle="Past expense records"
        actionText="Add New Expense"
        actionTo="/expenses"
        rightNode={<RefreshButton onClick={handleRefresh} loading={refreshing} />}
      />
      <ErrorAlert message={error} onRetry={handleRefresh} />

      <ExpenseSummaryCards
          loading={loading}
          totalRecords={totalRecords}
          totalAmount={totalExpenseAmount}
          recordsTitle="Total Records"
          recordsIcon="History"
          recordsSubtitle="Total number of entries"
          totalTitle="Total Expense"
          totalIcon="Receipt"
          totalSubtitle="Total money spent so far"
        />

      <SectionCard
        title="Expense Records"
        rightNode={
          loading && (
            <span className="text-xs font-medium text-gray-400 animate-pulse">
              Updating list...
            </span>
          )
        }
      >
        <div className="space-y-4">
          <div className="space-y-3">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title, category, or note..."
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${categoryFilter === 'all' ? 'bg-blue-600 text-white' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${categoryFilter === cat ? 'bg-blue-600 text-white' : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  {cat}
                </button>
              ))}
              {(search || categoryFilter !== 'all') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <ExpenseHistoryTable
            expenses={expenses}
            loading={loading}
            onDelete={handleDelete}
            onView={setViewId}
            formatDate={formatDate}
          />

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={total}
            pageSize={20}
            onPageChange={setPage}
          />
        </div>
      </SectionCard>

      {viewId && (
        <ExpenseDetailModal
          id={viewId}
          onClose={() => setViewId(null)}
          onDelete={(id) => { handleDelete(id); setViewId(null); }}
        />
      )}
    </div>
  );
}
