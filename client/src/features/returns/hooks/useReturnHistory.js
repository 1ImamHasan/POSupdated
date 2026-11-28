import { useCallback, useEffect, useState } from 'react';
import { getReturns } from '@/features/returns/api/returnsApi';
import { getErrorMessage, logError } from '@/utils/error';
import useRefresh from '@/hooks/useRefresh';

export default function useReturnHistory() {
  const [returns,    setReturns]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  const [stats,      setStats]      = useState({ totalReturns: 0, totalReturned: 0 });

  const fetchData = useCallback(async (p = 1, showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const res = await getReturns(p, 20);
      setReturns(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
      setStats(res.stats || { totalReturns: 0, totalReturned: 0 });
      setPage(p);
    } catch (err) {
      logError('useReturnHistory.fetchData', err);
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(1); }, [fetchData]);
  const { refreshing, handleRefresh } = useRefresh(() => fetchData(page, false));

  return { returns, loading, refreshing, error, page, totalPages, total, stats, handleRefresh, goToPage: p => fetchData(p) };
}
