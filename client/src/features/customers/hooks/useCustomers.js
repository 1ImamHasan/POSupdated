import { useEffect, useState } from 'react';
import { formatCurrency } from '@/utils/format';
import useCustomersFilters from './useCustomersFilters';
import useCustomersData from './useCustomersData';

export default function useCustomers() {
  const [page, setPage] = useState(1);

  const { search, setSearch, filter, setFilter, clearFilters, debounced } = useCustomersFilters();

  useEffect(() => {
    setPage(1);
  }, [debounced]);

  const {
    customers, stats, loading, refreshing, error,
    totalPages, total, handleRefresh,
  } = useCustomersData(page, debounced);

  return {
    loading, refreshing, error,
    page, setPage, totalPages, total,
    search, setSearch, filter, setFilter,
    filteredCustomers: customers,
    totalCustomers:   stats.totalCustomers,
    customersWithDue: stats.customersWithDue,
    totalDueAmount:   stats.totalDueAmount,
    totalSalesAmount: stats.totalSalesAmount,
    formatCurrency,
    clearFilters,
    handleRefresh,
  };
}
