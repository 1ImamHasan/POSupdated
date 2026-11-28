import { useCallback, useMemo, useState } from 'react';
import { updateSale } from '@/features/sales/api/salesApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';
import {
  createEmptyEditItem, createInitialEditForm,
  mapSaleToEditForm, buildUpdateSalePayload,
  getEditComputedSubtotal, getEditComputedTotal,
  getEditComputedDiscount, getEditComputedDue,
} from '@/features/sales/utils/salesHistoryUtils';

function validateEditForm(editForm, editComputedTotal) {
  if (!editForm.items.length)
    return 'At least one item is required.';
  for (const item of editForm.items) {
    if (!item.product)
      return 'Please select a product for all items.';
    if (!Number(item.quantity) || Number(item.quantity) <= 0)
      return 'Quantity must be greater than 0 for all items.';
  }
  // FIX: discount validation
  if (editForm.discountType === 'percentage') {
    const val = Number(editForm.discountValue) || 0;
    if (val < 0 || val > 100) return 'Percentage discount must be between 0 and 100.';
  }
  if (editForm.discountType === 'fixed') {
    const val = Number(editForm.discountValue) || 0;
    if (val < 0) return 'Discount amount cannot be negative.';
  }
  const paid = Number(editForm.paidAmount || 0);
  if (Number.isNaN(paid) || paid < 0) return 'Paid amount is invalid.';
  if (paid > editComputedTotal) return 'Paid amount cannot exceed the total amount.';
  if (!editForm.customerRef && !editForm.customerName?.trim())
    return 'Walk-in customer name is required.';
  return null;
}

export default function useEditSale(products, onEditSuccess) {
  const [editingSale, setEditingSale] = useState(null);
  const [editForm,    setEditForm]    = useState(createInitialEditForm);
  const [savingEdit,  setSavingEdit]  = useState(false);
  const [error,       setError]       = useState('');
  const toast = useToast();

  const openEditModal = useCallback((sale) => {
    setEditingSale(sale);
    setEditForm(mapSaleToEditForm(sale));
    setError('');
  }, []);

  const closeEditModal = useCallback(() => {
    setEditingSale(null);
    setEditForm(createInitialEditForm());
    setError('');
  }, []);

  const handleEditItemChange = useCallback((index, field, value) => {
    setEditForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i !== index) return item;
        if (field === 'product') {
          const selected = products.find(p => p._id === value) || null;
          return { ...item, product: value, productName: selected?.name || '', unitPrice: Number(selected?.salePrice || 0) };
        }
        return { ...item, [field]: value };
      }),
    }));
  }, [products]);

  const handleAddEditItem    = useCallback(() =>
    setEditForm(prev => ({ ...prev, items: [...prev.items, createEmptyEditItem()] })), []);

  const handleRemoveEditItem = useCallback((index) =>
    setEditForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) })), []);

  // FIX: discount সহ সব computed values
  const editComputedSubtotal = useMemo(
    () => getEditComputedSubtotal(editForm.items, products),
    [editForm.items, products]
  );
  const editComputedDiscount = useMemo(
    () => getEditComputedDiscount(editComputedSubtotal, editForm.discountType, editForm.discountValue),
    [editComputedSubtotal, editForm.discountType, editForm.discountValue]
  );
  const editComputedTotal = useMemo(
    () => getEditComputedTotal(editForm.items, products, editForm.discountType, editForm.discountValue),
    [editForm.items, products, editForm.discountType, editForm.discountValue]
  );
  const editComputedDue = useMemo(
    () => getEditComputedDue(editComputedTotal, editForm.paidAmount),
    [editComputedTotal, editForm.paidAmount]
  );

  // FIX: discount type পরিবর্তনে paidAmount রিসেট
  const handleEditDiscountTypeChange = useCallback((type) => {
    setEditForm(prev => ({ ...prev, discountType: type, discountValue: '' }));
  }, []);

  const handleUpdateSale = useCallback(async (e) => {
    e.preventDefault();
    if (!editingSale) { setError('No sale selected.'); return; }
    const validationError = validateEditForm(editForm, editComputedTotal);
    if (validationError) { setError(validationError); return; }
    try {
      setSavingEdit(true);
      setError('');
      await updateSale(editingSale._id, buildUpdateSalePayload(editForm));
      closeEditModal();
      toast.success('Sale updated');
      await onEditSuccess?.();
    } catch (err) {
      logError('useEditSale.handleUpdateSale', err);
      toast.error(getErrorMessage(err));
    } finally {
      setSavingEdit(false);
    }
  }, [editingSale, editForm, editComputedTotal, closeEditModal, onEditSuccess]);

  return {
    editingSale, editForm, setEditForm,
    savingEdit, error, setError,
    editComputedSubtotal, editComputedDiscount,
    editComputedTotal, editComputedDue,
    openEditModal, closeEditModal,
    handleEditItemChange, handleAddEditItem,
    handleRemoveEditItem, handleUpdateSale,
    handleEditDiscountTypeChange,
  };
}
