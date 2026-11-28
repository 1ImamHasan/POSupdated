import { useCallback, useEffect, useState } from 'react';

const ALL = 'All';
const DEBOUNCE_MS = 300;

export default function useProductsFilters() {
  const [searchTerm, setSearchTerm]             = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ALL);
  const [stockFilter, setStockFilter]           = useState('all');
  const [minPrice, setMinPrice]                 = useState('');
  const [maxPrice, setMaxPrice]                 = useState('');

  const [debounced, setDebounced] = useState({
    search: '', category: ALL, stockFilter: 'all', minPrice: '', maxPrice: '',
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced({
        search: searchTerm.trim(),
        category: selectedCategory,
        stockFilter,
        minPrice,
        maxPrice,
      });
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchTerm, selectedCategory, stockFilter, minPrice, maxPrice]);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedCategory(ALL);
    setStockFilter('all');
    setMinPrice('');
    setMaxPrice('');
  }, []);

  return {
    searchTerm, setSearchTerm,
    selectedCategory, setSelectedCategory,
    stockFilter, setStockFilter,
    minPrice, setMinPrice,
    maxPrice, setMaxPrice,
    clearFilters,
    debounced,
  };
}
