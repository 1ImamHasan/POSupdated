import { useCallback, useEffect, useState } from 'react';
import { getSuppliers, deleteSupplier } from '@/features/suppliers/api/suppliersApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';
import useRefresh from '@/hooks/useRefresh';

export default function useSuppliers() {
  const [suppliers,  setSuppliers]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  const toast = useToast();

  const fetchData = useCallback(async (p = 1, q = search, showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const res = await getSuppliers(p, 50, q);
      setSuppliers(res.data || []);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
      setPage(p);
    } catch (err) {
      logError('useSuppliers.fetchData', err);
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchData(1, search); }, []);

  const { refreshing, handleRefresh } = useRefresh(() => fetchData(page, search, false));

  const handleSearch = useCallback((val) => {
    setSearch(val);
    fetchData(1, val, false);
  }, [fetchData]);

  const handleDelete = useCallback(async (id) => {
    try {
      await deleteSupplier(id);
      toast.success('Supplier deleted');
      fetchData(page, search, false);
    } catch (err) {
      logError('useSuppliers.handleDelete', err);
      toast.error(getErrorMessage(err));
    }
  }, [page, search, fetchData, toast]);

  return {
    suppliers, loading, refreshing, error, search,
    page, totalPages, total,
    handleSearch, handleRefresh, handleDelete,
    goToPage: p => fetchData(p, search),
  };
}
