import CustomerSaleCard from './CustomerSaleCard';
import CustomerSalesTable from './CustomerSalesTable';

export default function CustomerSalesList({
  customerSales,
  getItemsSummary,
  getItemCount,
  getTotalQuantity,
  formatCurrency,
}) {
  if (customerSales.length === 0) {
    return (
      <p className="text-gray-500">No sale history found for this customer.</p>
    );
  }

  const sharedProps = {
    getItemsSummary,
    getItemCount,
    getTotalQuantity,
    formatCurrency,
  };

  return (
    <>
      <div className="space-y-3 lg:hidden">
        {customerSales.map(sale => (
          <CustomerSaleCard key={sale._id} sale={sale} {...sharedProps} />
        ))}
      </div>
      <CustomerSalesTable customerSales={customerSales} {...sharedProps} />
    </>
  );
}
