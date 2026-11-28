import { useEffect, useState } from 'react';
import useProductsFilters from './useProductsFilters';
import useProductsData from './useProductsData';

export default function useProducts() {
  const [page, setPage] = useState(1);

  const {
    searchTerm, setSearchTerm,
    selectedCategory, setSelectedCategory,
    stockFilter, setStockFilter,
    minPrice, setMinPrice,
    maxPrice, setMaxPrice,
    clearFilters,
    debounced,
  } = useProductsFilters();

  // Any filter change should bring the user back to page 1
  useEffect(() => {
    setPage(1);
  }, [debounced]);

  const {
    products, stats, loading, error, refreshing,
    totalPages, total,
    fetchProducts, handleRefresh, deleteProduct,
  } = useProductsData(page, debounced);

  return {
    loading, refreshing, error,
    page, setPage, totalPages, total,
    products,

    totalProducts: stats.totalProducts,
    lowStock: stats.lowStock,
    outOfStockCount: stats.outOfStock,
    categoriesCount: stats.categories.length,
    categories: ['All', ...stats.categories],
    lowStockThreshold: stats.lowStockThreshold,

    searchTerm, setSearchTerm,
    selectedCategory, setSelectedCategory,
    stockFilter, setStockFilter,
    minPrice, setMinPrice,
    maxPrice, setMaxPrice,

    fetchProducts, handleRefresh, deleteProduct, clearFilters,
  };
}
