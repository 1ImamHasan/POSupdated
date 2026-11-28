import SummaryCard from '@/components/ui/SummaryCard';

export default function ExpenseSummaryCards({
  loading,
  totalRecords,
  totalAmount,
  recordsTitle,
  recordsIcon,
  recordsSubtitle,
  totalTitle,
  totalIcon,
  totalSubtitle,
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <SummaryCard
        title={recordsTitle}
        value={loading ? '...' : totalRecords}
        icon={recordsIcon}
        subtitle={recordsSubtitle}
        compact
      />
      <SummaryCard
        title={totalTitle}
        value={loading ? '...' : `৳${Number(totalAmount).toLocaleString()}`}
        icon={totalIcon}
        subtitle={totalSubtitle}
        tone="red"
        compact
      />
    </div>
  );
}
