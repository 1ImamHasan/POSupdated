import { useMemo, useState } from 'react';
import { getSummaryMessage } from '@/features/dashboard/utils/dashboardUtils';
import useDashboardData from './useDashboardData';

export default function useDashboard() {
  const [chartRange, setChartRange] = useState('week');
  const { data, loading, refreshing, error, fetchAllData, handleRefresh } = useDashboardData();

  const today   = data?.today   ?? {};
  const overall = data?.overall ?? {};
  const recentSales      = data?.recentSales ?? [];
  const lowStockProducts = data?.lowStockProducts ?? [];
  const chartData         = data?.chart?.[chartRange] ?? [];

  const summaryMessage = useMemo(
    () => getSummaryMessage({
      netProfit:    overall.netProfit ?? 0,
      totalDue:     overall.totalDue ?? 0,
      lowStock:     overall.lowStock ?? 0,
      totalSales:   overall.totalSales ?? 0,
      totalExpense: overall.totalExpense ?? 0,
    }),
    [overall.netProfit, overall.totalDue, overall.lowStock, overall.totalSales, overall.totalExpense]
  );

  return {
    loading, refreshing, error, fetchAllData, handleRefresh,

    todaySalesCount: today.salesCount ?? 0,
    todayRevenue: today.revenue ?? 0,
    todayProfit: today.profit ?? 0,
    todayDue: today.due ?? 0,

    totalProducts: overall.totalProducts ?? 0,
    totalStockQty: overall.totalStockQty ?? 0,
    lowStockProducts,
    lowStock: overall.lowStock ?? 0,
    lowStockThreshold: overall.lowStockThreshold ?? 5,

    totalSales: overall.totalSales ?? 0,
    totalSalesCount: overall.totalSalesCount ?? 0,
    totalDue: overall.totalDue ?? 0,
    dueSalesCount: overall.dueSalesCount ?? 0,
    totalExpense: overall.totalExpense ?? 0,
    totalExpenseCount: overall.totalExpenseCount ?? 0,
    totalGrossProfit: overall.totalGrossProfit ?? 0,
    netProfit: overall.netProfit ?? 0,
    paidSalesCount: overall.paidSalesCount ?? 0,

    recentSales,
    chartData, chartRange, setChartRange,
    summaryMessage,
  };
}
