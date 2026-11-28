import { useCallback, useEffect, useState } from 'react';
import { getReportStats } from '@/features/reports/api/reportsApi';
import { getErrorMessage, logError } from '@/utils/error';
import useRefresh from '@/hooks/useRefresh';

export default function useReportsData(filters = {}) {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const fetchData = useCallback(async () => {
    try {
      setError('');
      const data = await getReportStats(filters);
      setStats(data);
    } catch (err) {
      logError('useReportsData.fetchData', err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters.startDate, filters.endDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const { refreshing, handleRefresh } = useRefresh(fetchData);

  return { stats, loading, refreshing, error, handleRefresh };
}
