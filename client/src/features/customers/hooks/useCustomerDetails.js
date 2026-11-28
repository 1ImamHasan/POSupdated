import { useCallback, useEffect, useState } from 'react';
import { getCustomerById } from '@/features/customers/api/customersApi';
import { getErrorMessage, logError } from '@/utils/error';
import useRefresh from '@/hooks/useRefresh';

const EMPTY_SUMMARY = { totalSalesCount: 0, totalSalesAmount: 0, totalPaidAmount: 0, totalDueAmount: 0 };

export default function useCustomerDetails(id) {
  const [customer, setCustomer]           = useState(null);
  const [customerSales, setCustomerSales] = useState([]);
  const [summary, setSummary]             = useState(EMPTY_SUMMARY);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');

  const fetchDetails = useCallback(async () => {
    if (!id) { setLoading(false); return; }
    try {
      setError('');
      const data = await getCustomerById(id);
      if (!data) throw new Error('Customer not found.');
      setCustomer(data.customer || null);
      setCustomerSales(data.sales || []);
      setSummary(data.summary || EMPTY_SUMMARY);
    } catch (err) {
      logError('useCustomerDetails.fetch', err);
      setError(getErrorMessage(err));
      setCustomer(null);
      setCustomerSales([]);
      setSummary(EMPTY_SUMMARY);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchDetails(); }, [fetchDetails]);

  const { refreshing, handleRefresh } = useRefresh(fetchDetails);

  const getItemsSummary = useCallback((sale) => {
    if (!sale?.items?.length) return '-';
    return sale.items.map(i => `${i.productName} ×${i.quantity}`).join(', ');
  }, []);

  const getItemCount = useCallback((sale) => sale?.items?.length || 0, []);

  const getTotalQuantity = useCallback((sale) => {
    return sale?.items?.reduce((sum, i) => sum + Number(i.quantity || 0), 0) || 0;
  }, []);

  return {
    customer, customerSales, loading, refreshing, error,
    handleRefresh,
    totalSalesCount:  summary.totalSalesCount,
    totalSalesAmount: summary.totalSalesAmount,
    totalPaidAmount:  summary.totalPaidAmount,
    totalDueAmount:   summary.totalDueAmount,
    getItemsSummary, getItemCount, getTotalQuantity,
  };
}
