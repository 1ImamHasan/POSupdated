import { useState, useCallback } from 'react';
import { getErrorMessage, logError } from '@/utils/error';

/**
 * useAsync — wraps an async function with loading/error/data state.
 * Logs actual error details in dev mode instead of swallowing them.
 */
export default function useAsync(asyncFn, options = {}) {
  const { onSuccess, onError, initialLoading = false } = options;

  const [loading, setLoading] = useState(initialLoading);
  const [error, setError]     = useState('');
  const [data, setData]       = useState(null);

  const execute = useCallback(
    async (...args) => {
      try {
        setLoading(true);
        setError('');
        const result = await asyncFn(...args);
        setData(result);
        onSuccess?.(result);
        return result;
      } catch (err) {
        const message = getErrorMessage(err);
        logError('useAsync', err);
        setError(message);
        onError?.(message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [asyncFn, onSuccess, onError]
  );

  return { loading, error, data, execute, setData, setError };
}
