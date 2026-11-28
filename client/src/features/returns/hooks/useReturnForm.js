import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createReturn } from '@/features/returns/api/returnsApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';

export default function useReturnForm(sale) {
  const [returnType, setReturnType] = useState('full');
  const [reason,     setReason]     = useState('');
  const [quantities, setQuantities] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');
  const navigate = useNavigate();
  const toast    = useToast();

  const updateQty = useCallback((productId, value) => {
    setQuantities(prev => ({ ...prev, [productId]: value }));
    if (error) setError('');
  }, [error]);

  function buildItems() {
    if (!sale) return [];
    if (returnType === 'full') return sale.items.map(i => ({ product: i.product, quantity: i.quantity }));
    return sale.items
      .filter(i => Number(quantities[i.product] || 0) > 0)
      .map(i => ({ product: i.product, quantity: Number(quantities[i.product]) }));
  }

  function validate() {
    if (!sale) return 'Sale data not loaded.';
    if (sale.isReturned) return 'This sale has already been returned.';
    if (returnType === 'partial') {
      const built = buildItems();
      if (built.length === 0) return 'Please enter return quantity for at least one item.';
    }
    return null;
  }

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const validErr = validate();
    if (validErr) { setError(validErr); return; }
    try {
      setSubmitting(true);
      setError('');
      await createReturn(sale._id, { returnType, items: buildItems(), reason: reason.trim() });
      toast.success('Return processed successfully');
      navigate('/return-history');
    } catch (err) {
      logError('useReturnForm.handleSubmit', err);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [sale, returnType, reason, quantities]);

  const returnAmount = !sale ? 0 : buildItems().reduce((sum, ri) => {
    const si = sale.items.find(i => i.product === ri.product);
    return sum + (si ? ri.quantity * si.unitPrice : 0);
  }, 0);

  return { returnType, setReturnType, reason, setReason, quantities, updateQty, submitting, error, returnAmount, handleSubmit };
}
