import { useCallback, useEffect, useState } from 'react';
import { getSales, getProducts, getCustomers, deleteSaleById } from '@/features/sales/api/salesApi';
import { getErrorMessage, logError } from '@/utils/error';
import useRefresh from '@/hooks/useRefresh';
import { useConfirm } from '@/context/ConfirmContext';
import { useToast } from '@/context/ToastContext';

const LIMIT = 20;

const EMPTY_SUMMARY = { totalSalesAmount: 0, totalPaidAmount: 0, totalDueAmount: 0 };

export default function useSalesHistoryData() {
  const [sales, setSales]           = useState([]);
  const [products, setProducts]     = useState([]);
  const [customers, setCustomers]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const [summary, setSummary]       = useState(EMPTY_SUMMARY);

  const confirm = useConfirm();
  const toast = useToast();

  const fetchSalesOnly = useCallback(async (currentPage = 1) => {
    try {
      const res = await getSales(currentPage, LIMIT);
      setSales(res?.data || []);
      setTotalPages(res?.totalPages || 1);
      setTotal(res?.total || 0);
      setSummary(res?.summary || EMPTY_SUMMARY);
    } catch (err) {
      logError('useSalesHistoryData.fetchSalesOnly', err);
      setError(getErrorMessage(err));
    }
  }, []);

  const fetchInitialData = useCallback(async (currentPage = 1, showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const [salesRes, productsData, customersData] = await Promise.all([
        getSales(currentPage, LIMIT),
        getProducts(),
        getCustomers(),
      ]);
      setSales(salesRes?.data || []);
      setTotalPages(salesRes?.totalPages || 1);
      setTotal(salesRes?.total || 0);
      setSummary(salesRes?.summary || EMPTY_SUMMARY);
      setProducts(Array.isArray(productsData) ? productsData : []);
      setCustomers(Array.isArray(customersData) ? customersData : []);
    } catch (err) {
      logError('useSalesHistoryData.fetchInitialData', err);
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => { fetchInitialData(page); }, [page, fetchInitialData]);

  const { refreshing, handleRefresh } = useRefresh(() => fetchInitialData(page, false));

  const handleDelete = useCallback(async (id) => {
    const ok = await confirm('Delete this sale? This action cannot be undone.');
    if (!ok) return;
    try {
      await deleteSaleById(id);
      await fetchSalesOnly(page);
      toast.success('Sale deleted');
    } catch (err) {
      logError('useSalesHistoryData.handleDelete', err);
      toast.error(getErrorMessage(err));
    }
  }, [confirm, fetchSalesOnly, page]);

  return {
    sales, products, customers,
    loading, error, refreshing,
    page, setPage, totalPages, total,
    totalPaidAmount:  summary.totalPaidAmount,
    totalDueAmount:   summary.totalDueAmount,
    totalSalesAmount: summary.totalSalesAmount,
    totalSalesCount:  summary.totalSalesCount ?? total,
    handleRefresh, fetchSalesOnly, handleDelete,
  };
}
