import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import ErrorAlert from '@/components/ui/ErrorAlert';
import ReturnForm from '@/features/returns/components/ReturnForm';
import useReturnForm from '@/features/returns/hooks/useReturnForm';
import { getErrorMessage, logError } from '@/utils/error';
import { getSaleById } from '@/features/sales/api/salesApi';

export default function SaleReturn() {
  const { saleId } = useParams();
  const [sale,    setSale]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    async function fetchSale() {
      try {
        setLoading(true);
        const data = await getSaleById(saleId);
        setSale(data);
      } catch (err) {
        logError('SaleReturn.fetchSale', err);
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    if (saleId) fetchSale();
  }, [saleId]);

  const form = useReturnForm(sale);

  return (
    <div className="space-y-3">
      <PageHeader
        title="Sale Return"
        subtitle="Process full or partial return"
        actionText="Return History"
        actionTo="/return-history"
      />
      <ErrorAlert message={error} />
      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white border border-gray-100" />
      ) : (
        <SectionCard title="Return Details">
          <ReturnForm {...form} sale={sale} />
        </SectionCard>
      )}
    </div>
  );
}
