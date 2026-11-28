import { useState, useEffect, useRef } from 'react';
import { globalSearch } from '@/services/searchApi';

export default function useGlobalSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ products: [], customers: [], sales: [] });
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults({ products: [], customers: [], sales: [] });
      setOpen(false);
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await globalSearch(query);
        setResults({
          products: data.products || [],
          customers: data.customers || [],
          sales: data.sales || [],
        });
        setOpen(true);
      } catch {
        setResults({ products: [], customers: [], sales: [] });
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const totalResults =
    results.products.length + results.customers.length + results.sales.length;

  function clearSearch() {
    setQuery('');
    setResults({ products: [], customers: [], sales: [] });
    setOpen(false);
  }

  return { query, setQuery, results, loading, open, setOpen, totalResults, clearSearch };
}
