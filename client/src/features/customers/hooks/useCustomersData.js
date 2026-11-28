import { useCallback, useEffect, useRef, useState } from 'react';
import { getCustomers } from '@/features/customers/api/customersApi';
import { getErrorMessage, logError } from '@/utils/error';
import useRefresh from '@/hooks/useRefresh';

const LIMIT = 20;
const EMPTY_STATS = { totalCustomers: 0, customersWithDue: 0, totalDueAmount: 0, totalSalesAmount: 0 };

export default function useCustomersData(page, filters) {
  const [customers,  setCustomers]  = useState([]);
  const [stats,      setStats]      = useState(EMPTY_STATS);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  // ISS-059: Track request sequence to prevent stale out-of-order responses
  const requestIdRef = useRef(0);

  const fetchData = useCallback(async (currentPage = page, showLoader = true) => {
    const currentReqId = ++requestIdRef.current;
    try {
      if (showLoader) setLoading(true);
      setError('');
      const params = {};
      if (filters.search)            params.search = filters.search;
      if (filters.filter !== 'all')  params.filter = filters.filter;
      const res = await getCustomers(currentPage, LIMIT, params);
      if (currentReqId !== requestIdRef.current) return;
      setCustomers(res?.data || []);
      setTotalPages(res?.totalPages || 1);
      setTotal(res?.total || 0);
      setStats(res?.stats || EMPTY_STATS);
    } catch (err) {
      if (currentReqId !== requestIdRef.current) return;
      logError('useCustomersData.fetchData', err);
      setError(getErrorMessage(err));
    } finally {
      if (currentReqId === requestIdRef.current && showLoader) {
        setLoading(false);
      }
    }
  }, [filters, page]);

  useEffect(() => {
    setLoading(true);
    fetchData(page);
  }, [fetchData, page]);

  const { refreshing, handleRefresh } = useRefresh(() => fetchData(page, false));

  return {
    customers, stats, loading, refreshing, error,
    totalPages, total, handleRefresh,
  };
}
