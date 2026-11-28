import { createContext, useContext, useCallback, useState, useEffect, useRef } from 'react';
import { getDashboardData } from '@/features/dashboard/api/dashboardApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useAuth } from './useAuth';
import useVisibilityRefresh from '@/hooks/useVisibilityRefresh';

const DashboardDataContext = createContext(null);

export function DashboardDataProvider({ children }) {
  const { user } = useAuth();
  const fetched = useRef(false);

  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  const fetchAllData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const result = await getDashboardData();
      setData(result);
    } catch (err) {
      logError('DashboardDataContext.fetchAllData', err);
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user || fetched.current) return;
    fetched.current = true;
    fetchAllData();
  }, [user, fetchAllData]);

  useVisibilityRefresh(() => { if (user) fetchAllData(false); });

  return (
    <DashboardDataContext.Provider value={{ data, loading, error, fetchAllData }}>
      {children}
    </DashboardDataContext.Provider>
  );
}

export function useDashboardDataContext() {
  return useContext(DashboardDataContext);
}
