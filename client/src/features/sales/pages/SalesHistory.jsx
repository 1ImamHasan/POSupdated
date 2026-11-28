import { Link, useNavigate } from 'react-router-dom';
import { formatCurrency, getSaleItemsSummary, getItemCount, getTotalQuantity } from '@/features/sales/utils/salesHistoryUtils';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import SalesEditModal from '@/features/sales/components/SalesEditModal';
import SalesHistoryList from '@/features/sales/components/SalesHistoryList';
import useSalesHistory, { useSalesFilters } from '@/features/sales/hooks/useSalesHistory';
import SalesHistoryFilters from '@/features/sales/components/SalesHistoryFilters';

export default function SalesHistory() {
  const navigate = useNavigate();
  const history = useSalesHistory();
  const {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    filteredSales,
    clearFilters,
  } = useSalesFilters(history.sales);

  return (
    <div className="space-y-3">
      <PageHeader
        title="Sales History"
        subtitle="All sales records"
        rightNode={
          <div className="flex items-center gap-2">
            <RefreshButton onClick={history.handleRefresh} loading={history.refreshing} />
            <Link
              to="/sales"
              className="inline-flex items-center rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition active:scale-[0.98] hover:bg-gray-50"
            >
              + New Sale
            </Link>
          </div>
        }
      />

      <ErrorAlert message={history.error} onRetry={history.handleRefresh} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          title="Total Sales"
          value={history.totalSalesCount ?? history.total}
          icon="ShoppingCart"
          subtitle="Transactions"
          compact
        />
        <SummaryCard
          title="Total Amount"
          value={formatCurrency(history.totalSalesAmount)}
          icon="Banknote"
          subtitle="Total sales amount"
          compact
        />
        <SummaryCard
          title="Paid Amount"
          value={formatCurrency(history.totalPaidAmount)}
          icon="CheckCircle2"
          subtitle="Cash collected"
          tone="green"
          compact
        />
        <SummaryCard
          title="Remaining Due"
          value={formatCurrency(history.totalDueAmount)}
          icon="Clock"
          subtitle="Unpaid balance"
          tone="red"
          compact
        />
      </div>

      <SectionCard
        title="Sales Records"
        rightNode={
          history.loading && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600 animate-pulse">
              Loading...
            </span>
          )
        }
      >
        <div className="space-y-3">
          <SalesHistoryFilters
            search={search}
            setSearch={setSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onClear={clearFilters}
          />
          <SalesHistoryList
            sales={filteredSales}
            loading={history.loading}
            error={history.error}
            editingSale={history.editingSale}
            formatCurrency={formatCurrency}
            getSaleItemsSummary={getSaleItemsSummary}
            getItemCount={getItemCount}
            getTotalQuantity={getTotalQuantity}
            openEditModal={history.openEditModal}
            onDelete={history.handleDelete}
            navigate={navigate}
          />

          {/* Pagination */}
          {history.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                Page {history.page} of {history.totalPages} — {history.total} sales
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => history.setPage(p => Math.max(1, p - 1))}
                  disabled={history.page === 1}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  ← Prev
                </button>
                {Array.from({ length: history.totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === history.totalPages || Math.abs(p - history.page) <= 1)
                  .reduce((acc, p, idx, arr) => {
                    if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((p, idx) =>
                    p === '...' ? (
                      <span key={`dots-${idx}`} className="px-2 text-xs text-gray-400">...</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => history.setPage(p)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition ${
                          history.page === p
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                <button
                  onClick={() => history.setPage(p => Math.min(history.totalPages, p + 1))}
                  disabled={history.page === history.totalPages}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      <SalesEditModal
        editingSale={history.editingSale}
        closeEditModal={history.closeEditModal}
        error={history.error}
        handleUpdateSale={history.handleUpdateSale}
        handleAddEditItem={history.handleAddEditItem}
        editForm={history.editForm}
        products={history.products}
        handleEditItemChange={history.handleEditItemChange}
        handleRemoveEditItem={history.handleRemoveEditItem}
        customers={history.customers}
        setEditForm={history.setEditForm}
        formatCurrency={formatCurrency}
        editComputedSubtotal={history.editComputedSubtotal}
        editComputedDiscount={history.editComputedDiscount}
        editComputedTotal={history.editComputedTotal}
        editComputedDue={history.editComputedDue}
        savingEdit={history.savingEdit}
        handleEditDiscountTypeChange={history.handleEditDiscountTypeChange}
      />
    </div>
  );
}