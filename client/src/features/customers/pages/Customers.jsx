import { formatCurrency } from '@/utils/format';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import Pagination from '@/components/ui/Pagination';
import CustomersList from '@/features/customers/components/CustomersList';
import ErrorAlert from '@/components/ui/ErrorAlert';
import useCustomers from '@/features/customers/hooks/useCustomers';

export default function Customers() {
  const {
    loading,
    refreshing,
    error,
    page,
    setPage,
    totalPages,
    total,
    search,
    filter,
    totalCustomers,
    customersWithDue,
    totalDueAmount,
    totalSalesAmount,
    filteredCustomers,
    setSearch,
    setFilter,
    clearFilters,
    handleRefresh,
  } = useCustomers();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Customers"
        subtitle="Manage customer accounts"
        rightNode={
          <RefreshButton onClick={handleRefresh} loading={refreshing} />
        }
        actionText="Add Customer"
        actionTo="/add-customer"
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Customers"
          value={totalCustomers}
          icon="Users"
          subtitle="Registered in system"
          compact
        />
        <SummaryCard
          title="Customers With Due"
          value={customersWithDue}
          icon="UserMinus"
          subtitle="Accounts with balance"
          tone="red"
          compact
        />
        <SummaryCard
          title="Total Due"
          value={formatCurrency(totalDueAmount)}
          icon="AlertCircle"
          subtitle="Outstanding receivables"
          tone="red"
          compact
        />
        <SummaryCard
          title="Total Sales"
          value={formatCurrency(totalSalesAmount)}
          icon="BarChart3"
          subtitle="Lifetime customer value"
          tone="green"
          compact
        />
      </div>

      <SectionCard
        title="Customers List"
        rightNode={
          refreshing && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600 animate-pulse">
              Updating...
            </span>
          )
        }
      >
        <div className="space-y-4">
          <div className="space-y-3 mb-4">
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, phone, or ID..."
              className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'due', label: 'Has Due' },
                { value: 'clear', label: 'No Due' },
              ].map(f => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => { setFilter(f.value); setPage(1); }}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                    filter === f.value
                      ? f.value === 'due'
                        ? 'bg-red-600 text-white'
                        : f.value === 'clear'
                          ? 'bg-green-600 text-white'
                          : 'bg-blue-600 text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              {(search || filter !== 'all') && (
                <button
                  type="button"
                  onClick={() => { clearFilters(); setPage(1); }}
                  className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <ErrorAlert message={error} onRetry={handleRefresh} />
          <CustomersList customers={filteredCustomers} loading={loading} />

          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={total}
            pageSize={20}
            onPageChange={setPage}
          />
        </div>
      </SectionCard>
    </div>
  );
}
