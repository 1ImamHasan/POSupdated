import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteExpenseById, getExpenses } from '@/features/expenses/api/expensesApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import useRefresh from '@/hooks/useRefresh';
import useExpensesFilters from './useExpensesFilters';

const LIMIT = 20;
const EMPTY_STATS = { totalRecords: 0, totalAmount: 0, categories: [] };

export default function useExpenseHistory() {
  const [page, setPage]         = useState(1);
  const [expenses, setExpenses] = useState([]);
  const [stats, setStats]       = useState(EMPTY_STATS);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);

  const confirm = useConfirm();
  const toast = useToast();
  // ISS-059: Request sequence tracker to guard against out-of-order stale responses
  const requestIdRef = useRef(0);

  const {
    search, setSearch, categoryFilter, setCategoryFilter, clearFilters, debounced,
  } = useExpensesFilters();

  useEffect(() => { setPage(1); }, [debounced]);

  const fetchExpenses = useCallback(async (currentPage = page, showLoader = true) => {
    const currentReqId = ++requestIdRef.current;
    try {
      if (showLoader) setLoading(true);
      setError('');
      const params = {};
      if (debounced.search)             params.search = debounced.search;
      if (debounced.category !== 'all') params.category = debounced.category;
      const res = await getExpenses(currentPage, LIMIT, params);
      if (currentReqId !== requestIdRef.current) return;
      setExpenses(res?.data || []);
      setTotalPages(res?.totalPages || 1);
      setTotal(res?.total || 0);
      setStats(res?.stats || EMPTY_STATS);
    } catch (err) {
      if (currentReqId !== requestIdRef.current) return;
      logError('useExpenseHistory.fetchExpenses', err);
      setError(getErrorMessage(err));
    } finally {
      if (currentReqId === requestIdRef.current && showLoader) {
        setLoading(false);
      }
    }
  }, [page, debounced]);

  useEffect(() => {
    setLoading(true);
    fetchExpenses(page);
  }, [fetchExpenses, page]);

  const { refreshing, handleRefresh } = useRefresh(() => fetchExpenses(page, false));

  const handleDelete = useCallback(async (id) => {
    const confirmed = await confirm('Delete this expense? This cannot be undone.');
    if (!confirmed) return;
    try {
      await deleteExpenseById(id);
      toast.success('Expense deleted');
      fetchExpenses(page, false); // refetch to keep stats/pagination accurate
    } catch (err) {
      logError('useExpenseHistory.handleDelete', err);
      toast.error(getErrorMessage(err));
    }
  }, [confirm, fetchExpenses, page, toast]);

  return {
    expenses, stats, loading, refreshing, error,
    totalPages, total, page, setPage,
    search, setSearch, categoryFilter, setCategoryFilter,
    clearFilters, handleDelete, handleRefresh, fetchExpenses,
  };
}
