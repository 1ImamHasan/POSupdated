import PageHeader from '@/components/layout/PageHeader';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import { formatCurrency } from '@/features/dashboard/utils/dashboardUtils';
import DashboardInsight from '@/features/dashboard/components/DashboardInsight';
import DashboardRecentSales from '@/features/dashboard/components/DashboardRecentSales';
import DashboardStockAlerts from '@/features/dashboard/components/DashboardStockAlerts';
import DashboardSalesChart from '@/features/dashboard/components/DashboardSalesChart';
import DashboardToday from '@/features/dashboard/components/DashboardToday';
import useDashboard from '@/features/dashboard/hooks/useDashboard';
import ErrorAlert from '@/components/ui/ErrorAlert';

export default function Dashboard() {
  const {
    loading, refreshing, error, handleRefresh,
    lowStockProducts, lowStockThreshold, recentSales, summaryMessage,
    totalProducts, totalStockQty, lowStock, totalSales, totalSalesCount,
    totalDue, dueSalesCount, totalExpense, totalExpenseCount,
    totalGrossProfit, netProfit, paidSalesCount,
    todaySalesCount, todayRevenue, todayProfit, todayDue,
    chartData, chartRange, setChartRange,
  } = useDashboard();

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-44 rounded-xl bg-gray-200" />
        <div className="h-14 rounded-2xl bg-gray-100" />
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-gray-100" />)}
        </div>
        <div className="h-56 rounded-2xl bg-gray-100" />
        <div className="grid grid-cols-2 gap-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 rounded-2xl bg-gray-100" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dashboard"
        subtitle={new Date().toLocaleDateString('en-BD', { weekday: 'long', day: 'numeric', month: 'long' })}
        rightNode={
          <div className="flex items-center gap-2">
            <RefreshButton onClick={handleRefresh} loading={refreshing} />
          </div>
        }
      />

      <ErrorAlert message={error} onRetry={handleRefresh} />
      <DashboardInsight summaryMessage={summaryMessage} />

      <DashboardToday
        todaySales={todaySalesCount}
        todayRevenue={todayRevenue}
        todayProfit={todayProfit}
        todayDue={todayDue}
        formatCurrency={formatCurrency}
      />

      {/* Overall Stats */}
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">Overall Stats</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard title="Total Revenue"  value={formatCurrency(totalSales)}      subtitle={`${totalSalesCount} invoices`}         icon="TrendingUp"    tone="blue"  compact />
          <SummaryCard title="Total Due"    value={formatCurrency(totalDue)}         subtitle={`${dueSalesCount} pending`}            icon="CreditCard"    tone={totalDue > 0 ? 'red' : 'default'} compact />
          <SummaryCard title="Gross Profit" value={formatCurrency(totalGrossProfit)} subtitle="Before expenses"                       icon="Wallet"        tone="green" compact />
          <SummaryCard title="Net Profit"   value={formatCurrency(netProfit)}        subtitle={netProfit >= 0 ? 'Profitable' : 'Loss'} icon="Landmark"    tone={netProfit >= 0 ? 'green' : 'red'} compact />
          <SummaryCard title="Products"     value={totalProducts}                    subtitle={`Stock: ${totalStockQty} units`}        icon="Package"                   compact />
          <SummaryCard title="Low Stock"    value={lowStock}                         subtitle={lowStock > 0 ? 'Needs restock' : 'Healthy'} icon="AlertTriangle" tone={lowStock > 0 ? 'red' : 'default'} compact />
          <SummaryCard title="Expense"      value={formatCurrency(totalExpense)}     subtitle={`${totalExpenseCount} entries`}         icon="Receipt"       tone="red"   compact />
          <SummaryCard title="Paid Sales"   value={paidSalesCount}                   subtitle="Fully paid"                            icon="CheckCircle2"  tone="green" compact />
        </div>
      </div>

      <DashboardSalesChart
        data={chartData}
        formatCurrency={formatCurrency}
        range={chartRange}
        onRangeChange={setChartRange}
      />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <DashboardRecentSales recentSales={recentSales} formatCurrency={formatCurrency} />
        <DashboardStockAlerts lowStockProducts={lowStockProducts} threshold={lowStockThreshold} />
      </div>
    </div>
  );
}
