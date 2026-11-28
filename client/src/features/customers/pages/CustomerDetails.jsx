import { formatCurrency } from '@/utils/format';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '@/components/layout/PageHeader';
import CustomerDetailsSummary from '@/features/customers/components/CustomerDetailsSummary';
import CustomerSalesList from '@/features/customers/components/CustomerSalesList';
import useCustomerDetails from '@/features/customers/hooks/useCustomerDetails';
import RefreshButton from '@/components/ui/RefreshButton';
import ErrorAlert from '@/components/ui/ErrorAlert';

export default function CustomerDetails() {
  const { id: customerId } = useParams();

  const {
    customer,
    customerSales,
    loading,
    error,
    refreshing,
    handleRefresh,
    totalSalesCount,
    totalSalesAmount,
    totalPaidAmount,
    totalDueAmount,
    getItemsSummary,
    getItemCount,
    getTotalQuantity,
  } = useCustomerDetails(customerId);

  if (loading && !refreshing) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-20 bg-gray-100 rounded-2xl w-full" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-gray-100 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-gray-100 rounded-2xl w-full" />
      </div>
    );
  }

  if (error) {
    return <ErrorAlert message={error} onRetry={handleRefresh} />;
  }

  if (!customer) {
    return (
      <TableEmpty
        title="Customer not found"
        subtitle="The customer you are looking for does not exist."
      />
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={customer.name}
        subtitle={`${customer.phone || 'No phone'} | ${customer.customerId || 'No ID'}`}
        rightNode={
          <div className="flex items-center gap-2">
            <Link to="/customers" variant="secondary">
              Back
            </Link>
            <RefreshButton onClick={handleRefresh} loading={refreshing} />
          </div>
        }
      />

      <CustomerDetailsSummary
        totalSalesCount={totalSalesCount}
        totalSalesAmount={totalSalesAmount}
        totalPaidAmount={totalPaidAmount}
        totalDueAmount={totalDueAmount}
        formatCurrency={formatCurrency}
      />

      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800">Sales History</h3>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
            {customerSales.length} Invoices
          </span>
        </div>
        <CustomerSalesList
          customerSales={customerSales}
          getItemsSummary={getItemsSummary}
          getItemCount={getItemCount}
          getTotalQuantity={getTotalQuantity}
          formatCurrency={formatCurrency}
        />
      </div>
    </div>
  );
}
