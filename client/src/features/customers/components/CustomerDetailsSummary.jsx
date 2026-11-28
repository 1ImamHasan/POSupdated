import SummaryCard from '@/components/ui/SummaryCard';

export default function CustomerDetailsSummary({
  totalSalesCount,
  totalSalesAmount,
  totalPaidAmount,
  totalDueAmount,
  formatCurrency,
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        title="Total Orders"
        value={totalSalesCount}
        icon="ShoppingBag"
        subtitle="Successfull orders"
        compact
      />
      <SummaryCard
        title="Total Value"
        value={formatCurrency(totalSalesAmount)}
        icon="Banknote"
        subtitle="Total sales amount"
        tone="primary"
        compact
      />
      <SummaryCard
        title="Paid Amount"
        value={formatCurrency(totalPaidAmount)}
        icon="CheckCircle2"
        subtitle="Total cash received"
        tone="green"
        compact
      />
      <SummaryCard
        title="Balance Due"
        value={formatCurrency(totalDueAmount)}
        icon="Clock"
        subtitle="Unpaid amount"
        tone="red"
        compact
      />
    </div>
  );
}
