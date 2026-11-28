import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import ReportsFilters from '@/features/reports/components/ReportsFilters';
import ReportsTopProducts from '@/features/reports/components/ReportsTopProducts';
import useReports from '@/features/reports/hooks/useReports';
import { formatCurrency } from '@/features/reports/utils/reportsUtils';

export default function Reports() {
  const reports = useReports();

  return (
    <div className="space-y-3">
      <PageHeader
        title="Reports"
        subtitle="Sales and profit insights"
        rightNode={
          <RefreshButton
            onClick={reports.handleRefresh}
            loading={reports.refreshing}
          />
        }
      />

      <ErrorAlert message={reports.error} onRetry={reports.handleRefresh} />

      <SectionCard title="Filter by Date">
        <ReportsFilters
          filterType={reports.filterType}
          startDate={reports.startDate}
          endDate={reports.endDate}
          onFilterTypeChange={reports.setFilterType}
          onStartDateChange={reports.setStartDate}
          onEndDateChange={reports.setEndDate}
        />
      </SectionCard>

      <SectionCard title="Filtered Summary">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="Total Sales"
            value={formatCurrency(reports.totalSales)}
            subtitle={`${reports.totalSalesCount || 0} invoices`}
            icon="TrendingUp"
            tone="blue"
            compact
          />
          <SummaryCard
            title="Total Paid"
            value={formatCurrency(reports.totalPaid)}
            subtitle="Cash collected"
            icon="CheckCircle2"
            tone="green"
            compact
          />
          <SummaryCard
            title="Total Due"
            value={formatCurrency(reports.totalDue)}
            subtitle={reports.totalDue > 0 ? 'Pending collection' : 'All clear'}
            icon="CreditCard"
            tone={reports.totalDue > 0 ? 'red' : 'default'}
            compact
          />
          <SummaryCard
            title="Gross Profit"
            value={formatCurrency(reports.totalGrossProfit)}
            subtitle="Before expenses"
            icon="Wallet"
            tone="green"
            compact
          />
          <SummaryCard
            title="Total Expense"
            value={formatCurrency(reports.totalExpense)}
            subtitle="Money spent"
            icon="Receipt"
            tone="red"
            compact
          />
          <SummaryCard
            title="Net Profit"
            icon="Landmark"
            value={formatCurrency(reports.netProfit)}
            subtitle={reports.netProfit >= 0 ? 'Profitable period' : 'Running at loss'}
            tone={reports.netProfit >= 0 ? 'green' : 'red'}
            compact
          />
        </div>
      </SectionCard>

      <SectionCard title="Top Selling Products">
        <ReportsTopProducts
          topProducts={reports.topProducts}
          formatCurrency={formatCurrency}
        />
      </SectionCard>
    </div>
  );
}
