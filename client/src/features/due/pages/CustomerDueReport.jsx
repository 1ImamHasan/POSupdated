import PageHeader from '@/components/layout/PageHeader';
import { formatCurrency } from '@/utils/format';
import ErrorAlert from '@/components/ui/ErrorAlert';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';

import DueReportFilters from '@/features/due/components/DueReportFilters';
import DueReportTable from '@/features/due/components/DueReportTable';
import useDueReport from '@/features/due/hooks/useDueReport';

export default function CustomerDueReport() {
  const dueReport = useDueReport();

  if (dueReport.loading && !dueReport.refreshing) {
    return (
      <div className="space-y-3 animate-pulse">
        <div className="h-20 bg-white border border-gray-100 rounded-2xl w-full" />
        <ErrorAlert message={dueReport.error} onRetry={dueReport.handleRefresh} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-24 bg-white border border-gray-100 rounded-2xl"
            />
          ))}
        </div>
        <div className="h-96 bg-white border border-gray-100 rounded-2xl w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <PageHeader
        title="Customer Due Report"
        subtitle="Customer balance overview"
        rightNode={
          <RefreshButton
            onClick={dueReport.handleRefresh}
            loading={dueReport.refreshing}
          />
        }
        actionText="Customers"
        actionTo="/customers"
      />

      <ErrorAlert message={dueReport.error} onRetry={dueReport.handleRefresh} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          title="Total Due Customers"
          value={dueReport.totalDueCustomers}
          icon="UserMinus"
          subtitle="Accounts with balance"
          tone="red"
          compact
        />

        <SummaryCard
          title="Total Due"
          value={formatCurrency(dueReport.totalDueAmount)}
          icon="AlertCircle"
          subtitle="Outstanding receivables"
          tone="red"
          compact
        />

        <SummaryCard
          title="Total Paid"
          value={formatCurrency(dueReport.totalPaidAmount)}
          icon="BadgeCheck"
          subtitle="Collected from customers"
          tone="green"
          compact
        />
      </div>

      <SectionCard title="Due Report">
        <div className="space-y-4">
          <DueReportFilters {...dueReport} />
          <DueReportTable {...dueReport} />
        </div>
      </SectionCard>
    </div>
  );
}
