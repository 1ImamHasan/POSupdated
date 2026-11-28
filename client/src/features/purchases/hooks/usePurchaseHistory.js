import { useCallback, useEffect, useState } from 'react';
import { getPurchases, deletePurchase } from '@/features/purchases/api/purchasesApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';
import useRefresh from '@/hooks/useRefresh';

export default function usePurchaseHistory() {
  const [purchases, setPurchases] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [page,      setPage]      = useState(1);
  const [totalPages,setTotalPages]= useState(1);
  const [total,     setTotal]     = useState(0);
  const [stats,     setStats]     = useState({ totalPurchases: 0, totalSpent: 0 });
  const toast = useToast();

  const fetchData = useCallback(async (p = 1, showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const res = await getPurchases(p, 20);
      setPurchases(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
      setStats(res.stats || { totalPurchases: 0, totalSpent: 0 });
      setPage(p);
    } catch (err) {
      logError('usePurchaseHistory.fetchData', err);
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(1); }, [fetchData]);

  const { refreshing, handleRefresh } = useRefresh(() => fetchData(page, false));

  const handleDelete = useCallback(async (id) => {
    try {
      await deletePurchase(id);
      toast.success('Purchase deleted & stock restored');
      await fetchData(page, false);
    } catch (err) {
      logError('usePurchaseHistory.handleDelete', err);
      toast.error(getErrorMessage(err));
    }
  }, [page, fetchData, toast]);

  return {
    purchases, loading, refreshing, error,
    page, totalPages, total, stats,
    handleRefresh, handleDelete,
    goToPage: (p) => fetchData(p),
  };
}
