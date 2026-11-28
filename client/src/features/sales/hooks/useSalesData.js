import { useCallback, useEffect, useState } from 'react';
import { getProducts, getCustomers } from '@/features/sales/api/salesApi';
import { getErrorMessage, logError } from '@/utils/error';

export default function useSalesData() {
  const [products, setProducts]   = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loadingProducts, setLoadingProducts]   = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      setError('');
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      logError('useSalesData.fetchProducts', err);
      setError(getErrorMessage(err));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoadingCustomers(true);
      const data = await getCustomers();
      setCustomers(Array.isArray(data) ? data : []);

      // Prefill customer from sessionStorage (set by CustomerDetails page)
      const prefillName = sessionStorage.getItem('sales_prefill_customer');
      if (prefillName && Array.isArray(data)) {
        sessionStorage.removeItem('sales_prefill_customer');
        return data.find(c => c.customerId === prefillName || c.name === prefillName) || null;
      }
      return null;
    } catch (err) {
      logError('useSalesData.fetchCustomers', err);
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoadingCustomers(false);
    }
  }, []);

  const fetchInitialData = useCallback(async () => {
    await Promise.all([fetchProducts(), fetchCustomers()]);
  }, [fetchProducts, fetchCustomers]);

  useEffect(() => { fetchInitialData(); }, [fetchInitialData]);

  return {
    products, setProducts,
    customers,
    isLoading: loadingProducts || loadingCustomers,
    error, setError,
    fetchProducts, fetchCustomers, fetchInitialData,
  };
}
