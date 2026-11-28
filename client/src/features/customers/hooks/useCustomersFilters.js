import { useCallback, useEffect, useState } from 'react';

const DEBOUNCE_MS = 300;

export default function useCustomersFilters() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [debounced, setDebounced] = useState({ search: '', filter: 'all' });

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced({ search: search.trim(), filter });
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search, filter]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setFilter('all');
  }, []);

  return { search, setSearch, filter, setFilter, clearFilters, debounced };
}
