import { useDashboardDataContext } from '@/context/DashboardDataContext';
import useRefresh from '@/hooks/useRefresh';

export default function useDashboardData() {
  const { data, loading, error, fetchAllData } = useDashboardDataContext();
  const { refreshing, handleRefresh } = useRefresh(() => fetchAllData(false));

  return { data, loading, refreshing, error, handleRefresh, fetchAllData };
}
