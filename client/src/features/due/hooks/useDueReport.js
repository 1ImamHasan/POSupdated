import { useCallback, useEffect, useState } from 'react';
import { getDueReport } from '@/features/due/api/dueApi';
import { getErrorMessage, logError } from '@/utils/error';
import useRefresh from '@/hooks/useRefresh';

export default function useDueReport() {
  const [customers, setCustomers] = useState([]);
  const [summary, setSummary]     = useState({ totalDueCustomers: 0, totalDueAmount: 0, totalPaidAmount: 0 });
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [startDate, setStartDate]   = useState('');
  const [endDate, setEndDate]       = useState('');

  const fetchData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const params = { filterType };
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (filterType === 'custom' && startDate && endDate) {
        params.startDate = startDate;
        params.endDate   = endDate;
      }
      const result = await getDueReport(params);
      setCustomers(Array.isArray(result?.customers) ? result.customers : []);
      setSummary(result?.summary || { totalDueCustomers: 0, totalDueAmount: 0, totalPaidAmount: 0 });
    } catch (err) {
      logError('useDueReport.fetchData', err);
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [searchTerm, filterType, startDate, endDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { refreshing, handleRefresh } = useRefresh(() => fetchData(false));

  const resetFilters = useCallback(() => {
    setSearchTerm(''); setFilterType('all'); setStartDate(''); setEndDate('');
  }, []);

  return {
    filteredSales: customers, filteredCustomers: customers,
    loading, refreshing, error, handleRefresh,
    totalDueCustomers: summary.totalDueCustomers,
    filteredCount: customers.length,
    totalDueAmount: summary.totalDueAmount,
    totalPaidAmount: summary.totalPaidAmount,
    searchTerm, setSearchTerm, filterType, setFilterType,
    startDate, setStartDate, endDate, setEndDate, resetFilters,
  };
}
