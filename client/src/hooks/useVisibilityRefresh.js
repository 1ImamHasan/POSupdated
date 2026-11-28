import { useEffect, useRef } from 'react';

/**
 * useVisibilityRefresh — tab আবার visible/active হলে silently refetch করে।
 * minIntervalMs দিয়ে throttle করা, যাতে দ্রুত tab switch করলে বারবার কল না হয়।
 */
export default function useVisibilityRefresh(refreshFn, { minIntervalMs = 30000 } = {}) {
  const lastRun = useRef(0);

  useEffect(() => {
    lastRun.current = Date.now();
    function handleVisibility() {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastRun.current < minIntervalMs) return;
      lastRun.current = now;
      refreshFn();
    }

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [refreshFn, minIntervalMs]);
}
