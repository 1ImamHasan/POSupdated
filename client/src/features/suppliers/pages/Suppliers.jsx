import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import SuppliersList from '@/features/suppliers/components/SuppliersList';
import useSuppliers from '@/features/suppliers/hooks/useSuppliers';

export default function Suppliers() {
  const {
    suppliers, loading, refreshing, error, search,
    total, handleSearch, handleRefresh, handleDelete,
    goToPage, page, totalPages,
  } = useSuppliers();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Suppliers"
        subtitle="Manage your suppliers"
        rightNode={<RefreshButton onClick={handleRefresh} loading={refreshing} />}
        actionText="Add Supplier"
        actionTo="/add-supplier"
      />
      <ErrorAlert message={error} onRetry={handleRefresh} />

      <SummaryCard title="Total Suppliers" value={total} icon="Truck" tone="blue" compact />

      <SectionCard title="Supplier List">
        <div className="mb-3">
          <input
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search suppliers..."
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
        <SuppliersList
          suppliers={suppliers} loading={loading}
          error={error} onDelete={handleDelete}
        />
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
