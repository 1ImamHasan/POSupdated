import { getErrorMessage } from '@/utils/error';
import { useEffect, useMemo, useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import RefreshButton from '@/components/ui/RefreshButton';
import SummaryCard from '@/components/ui/SummaryCard';
import useRefresh from '@/hooks/useRefresh';
import DueCollectionTable from '@/features/due/components/DueCollectionTable';
import DueCollectionFilters from '@/features/due/components/DueCollectionFilters';
import { getDueSales } from '@/features/due/api/dueApi';
import { collectDuePayment } from '@/features/sales/api/salesApi';

export default function DueCollection() {
  const [sales, setSales]                     = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState('');
  const [collectionAmounts, setCollectionAmounts] = useState({});
  const [submittingId, setSubmittingId]       = useState(null);
  const [search, setSearch]                   = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [amountFilter, setAmountFilter]       = useState('all');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim().toLowerCase()), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { fetchSales(); }, []);

  async function fetchSales(showLoader = true) {
    try {
      if (showLoader) setLoading(true);
      setError('');
      const data = await getDueSales();
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      if (showLoader) setLoading(false);
    }
  }

  const { refreshing, handleRefresh } = useRefresh(() => fetchSales(false));

  const dueSales = useMemo(
    () => sales.filter(sale => Number(sale.dueAmount) > 0),
    [sales]
  );

  const filteredSales = useMemo(() => {
    let result = dueSales;
    if (debouncedSearch) {
      result = result.filter(s =>
        s.customerName?.toLowerCase().includes(debouncedSearch) ||
        s.customerPhone?.toLowerCase().includes(debouncedSearch) ||
        s.customerId?.toLowerCase().includes(debouncedSearch) ||
        s._id?.toLowerCase().includes(debouncedSearch)
      );
    }
    if (amountFilter === '500+')  result = result.filter(s => Number(s.dueAmount) >= 500);
    if (amountFilter === '1000+') result = result.filter(s => Number(s.dueAmount) >= 1000);
    if (amountFilter === '5000+') result = result.filter(s => Number(s.dueAmount) >= 5000);
    return result;
  }, [dueSales, debouncedSearch, amountFilter]);

  const totalDue = useMemo(
    () => dueSales.reduce((sum, sale) => sum + Number(sale.dueAmount || 0), 0),
    [dueSales]
  );

  async function handleCollect(sale) {
    const amount = Number(collectionAmounts[sale._id]);
    if (!amount || amount <= 0) { setError('Please enter a valid amount.'); return; }
    try {
      setSubmittingId(sale._id);
      setError('');
      const updated = await collectDuePayment(sale._id, amount);
      setSales(prev => prev.map(s => s._id === sale._id ? updated : s));
      setCollectionAmounts(prev => ({ ...prev, [sale._id]: '' }));
    } catch (err) {
      setError(err.message || 'Failed to collect payment.');
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-3">
      <PageHeader
        title="Due Collection"
        subtitle="Collect outstanding payments"
        actionText="Customer List"
        actionTo="/customers"
        rightNode={<RefreshButton onClick={handleRefresh} loading={refreshing} />}
      />
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard title="Total Due"    value={loading ? '...' : `৳${totalDue.toLocaleString()}`} icon="HandCoins" subtitle="Awaiting collection"       tone="red"     compact />
        <SummaryCard title="Due Invoices" value={loading ? '...' : dueSales.length}                 icon="FileText"  subtitle="Pending payment records"    tone="primary" compact />
      </div>
      <SectionCard title="Due Sales List"
        rightNode={loading && <span className="text-xs font-medium text-blue-500 animate-pulse">Fetching data...</span>}>
        <ErrorAlert message={error} />
        <DueCollectionFilters
          search={search} setSearch={setSearch}
          amountFilter={amountFilter} setAmountFilter={setAmountFilter}
          onClear={() => { setSearch(''); setAmountFilter('all'); }}
          hasFilters={search !== '' || amountFilter !== 'all'}
        />
        <DueCollectionTable
          dueSales={filteredSales} loading={loading}
          collectionAmounts={collectionAmounts}
          onAmountChange={(id, value) => setCollectionAmounts(prev => ({ ...prev, [id]: value }))}
          onCollect={handleCollect}
          submittingId={submittingId}
        />
      </SectionCard>
    </div>
  );
}
