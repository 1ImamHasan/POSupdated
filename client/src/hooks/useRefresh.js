import { useState } from 'react';
import { logError } from '@/utils/error';

/**
 * useRefresh — refreshing state + handleRefresh wrapper.
 * Errors are logged but not swallowed silently.
 */
export default function useRefresh(fetchFn) {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState('');

  async function handleRefresh() {
    try {
      setRefreshing(true);
      setRefreshError('');
      await fetchFn();
    } catch (err) {
      const msg = err?.message || 'Refresh failed.';
      logError('useRefresh', err);
      setRefreshError(msg);
    } finally {
      setRefreshing(false);
    }
  }

  return { refreshing, refreshError, handleRefresh };
}
