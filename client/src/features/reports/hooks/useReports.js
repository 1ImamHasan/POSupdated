import { useState } from 'react';
import useReportsData from './useReportsData';

export default function useReports() {
  const [filterType, setFilterType] = useState('today');
  const [startDate,  setStartDate]  = useState('');
  const [endDate,    setEndDate]    = useState('');

  const { stats, loading, refreshing, error, handleRefresh } =
    useReportsData({ filterType, startDate, endDate });

  return {
    loading, refreshing, error, handleRefresh,
    filterType, setFilterType,
    startDate,  setStartDate,
    endDate,    setEndDate,
    totalSalesCount:  stats?.totalSalesCount  || 0,
    totalSales:       stats?.totalSales       || 0,
    totalPaid:        stats?.totalPaid        || 0,
    totalDue:         stats?.totalDue         || 0,
    totalGrossProfit: stats?.totalGrossProfit || 0,
    totalExpense:     stats?.totalExpense     || 0,
    netProfit:        stats?.netProfit        || 0,
    topProducts:      stats?.topProducts      || [],
  };
}
