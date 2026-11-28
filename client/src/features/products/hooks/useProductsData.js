import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteProductById, getProducts } from '@/features/products/api/productsApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';
import useRefresh from '@/hooks/useRefresh';

const LIMIT = 20;
const EMPTY_STATS = { totalProducts: 0, lowStock: 0, outOfStock: 0, categories: [], lowStockThreshold: 5 };

function buildParams(page, filters) {
  const params = { page, limit: LIMIT };
  if (filters.search)                                   params.search = filters.search;
  if (filters.category && filters.category !== 'All')   params.category = filters.category;
  if (filters.stockFilter && filters.stockFilter !== 'all') params.stockFilter = filters.stockFilter;
  if (filters.minPrice)                                 params.minPrice = filters.minPrice;
  if (filters.maxPrice)                                 params.maxPrice = filters.maxPrice;
  return params;
}

export default function useProductsData(page, filters) {
  const [products, setProducts]     = useState([]);
  const [stats, setStats]           = useState(EMPTY_STATS);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const confirm = useConfirm();
  const toast = useToast();
  // ISS-059: Request sequence tracker to guard against out-of-order stale responses
  const requestIdRef = useRef(0);

  const fetchProducts = useCallback(async (currentPage = page, showLoader = true) => {
    const currentReqId = ++requestIdRef.current;
    try {
      if (showLoader) setLoading(true);
      setError('');
      const res = await getProducts(buildParams(currentPage, filters));
      if (currentReqId !== requestIdRef.current) return;
      setProducts(res?.data || []);
      setTotalPages(res?.totalPages || 1);
      setTotal(res?.total || 0);
      setStats(res?.stats || EMPTY_STATS);
    } catch (err) {
      if (currentReqId !== requestIdRef.current) return;
      const message = getErrorMessage(err);
      logError('useProductsData.fetchProducts', err);
      setError(message);
    } finally {
      if (currentReqId === requestIdRef.current && showLoader) {
        setLoading(false);
      }
    }
  }, [filters, page]);

  useEffect(() => {
    setLoading(true);
    fetchProducts(page);
  }, [fetchProducts, page]);

  const { refreshing, handleRefresh } = useRefresh(() => fetchProducts(page, false));

  const deleteProduct = useCallback(async (productId) => {
    const confirmed = await confirm('Are you sure you want to delete this product?');
    if (!confirmed) return;
    try {
      await deleteProductById(productId);
      toast.success('Product deleted');
      fetchProducts(page, false); // refetch to keep stats/pagination accurate
    } catch (err) {
      logError('useProductsData.deleteProduct', err);
      toast.error(getErrorMessage(err));
    }
  }, [confirm, fetchProducts, page, toast]);

  return {
    products, stats, loading, error, refreshing,
    totalPages, total, deleteProduct, handleRefresh, fetchProducts,
  };
}
