import { useCallback, useEffect, useState } from 'react';

const DEBOUNCE_MS = 300;

export default function useExpensesFilters() {
  const [search, setSearch]             = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [debounced, setDebounced] = useState({ search: '', category: 'all' });

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced({ search: search.trim(), category: categoryFilter });
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search, categoryFilter]);

  const clearFilters = useCallback(() => {
    setSearch('');
    setCategoryFilter('all');
  }, []);

  return { search, setSearch, categoryFilter, setCategoryFilter, clearFilters, debounced };
}
