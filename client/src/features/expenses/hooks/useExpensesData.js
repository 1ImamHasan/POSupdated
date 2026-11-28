import { useState, useCallback, useEffect } from 'react';
import { getExpenses } from '@/features/expenses/api/expensesApi';

const EMPTY_STATS = { totalRecords: 0, totalAmount: 0, categories: [] };

export default function useExpensesData() {
  const [stats, setStats]     = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      // Add-Expense page only needs the summary numbers — request minimal data (limit=1)
      const res = await getExpenses(1, 1);
      setStats(res?.stats || EMPTY_STATS);
    } catch {
      setStats(EMPTY_STATS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, fetchStats };
}
