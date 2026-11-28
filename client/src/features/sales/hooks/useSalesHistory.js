import { useCallback, useMemo, useState } from 'react';
import useEditSale from './useEditSale';
import useSalesHistoryData from './useSalesHistoryData';

export default function useSalesHistory() {
  const historyData = useSalesHistoryData();
  const editSale    = useEditSale(historyData.products, historyData.fetchSalesOnly);

  return { ...historyData, ...editSale };
}

export function useSalesFilters(sales) {
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredSales = useMemo(() => sales.filter(sale => {
    const matchStatus = statusFilter === 'all' || sale.paymentStatus === statusFilter;
    const term        = search.toLowerCase().trim();
    const matchSearch =
      !term ||
      sale.customerName?.toLowerCase().includes(term) ||
      sale._id?.slice(-6).toLowerCase().includes(term) ||
      sale.customerId?.toLowerCase().includes(term);
    return matchStatus && matchSearch;
  }), [sales, search, statusFilter]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('all');
  }, []);

  return { search, setSearch, statusFilter, setStatusFilter, filteredSales, clearFilters };
}
