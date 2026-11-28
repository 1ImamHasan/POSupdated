import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPurchase } from '@/features/purchases/api/purchasesApi';
import { getErrorMessage, logError } from '@/utils/error';
import { useToast } from '@/context/ToastContext';

const EMPTY_ITEM = { product: '', productName: '', quantity: '', purchasePrice: '' };

export default function usePurchaseForm(products) {
  const [supplier,    setSupplier]    = useState('');
  const [supplierId,  setSupplierId]  = useState('');
  const [notes,       setNotes]       = useState('');
  const [purchasedAt, setPurchasedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [items,       setItems]       = useState([{ ...EMPTY_ITEM }]);
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');
  const [pricingAlerts, setPricingAlerts] = useState([]);

  const navigate = useNavigate();
  const toast    = useToast();

  // Called when an existing supplier is picked from the dropdown — keeps the
  // Supplier document properly linked via ObjectId, not just duplicated as text.
  const selectSupplier = useCallback((id, name) => {
    setSupplierId(id);
    setSupplier(name);
    if (error) setError('');
  }, [error]);

  // Called when typing a free-text supplier name (no matching dropdown entry) —
  // no ObjectId link, only the name is recorded, same as before this fix.
  const typeSupplierName = useCallback((name) => {
    setSupplierId('');
    setSupplier(name);
    if (error) setError('');
  }, [error]);

  const addItem = useCallback(() => {
    setItems(prev => [...prev, { ...EMPTY_ITEM }]);
  }, []);

  const removeItem = useCallback((index) => {
    setItems(prev => prev.length === 1 ? prev : prev.filter((_, i) => i !== index));
  }, []);

  const updateItem = useCallback((index, field, value) => {
    setItems(prev => prev.map((item, i) => {
      if (i !== index) return item;
      const updated = { ...item, [field]: value };
      if (field === 'product') {
        const found = products.find(p => p._id === value);
        updated.productName   = found?.name          || '';
        updated.purchasePrice = found?.purchasePrice ?? '';
      }
      return updated;
    }));
    if (error) setError('');
  }, [products, error]);

  // Barcode scan: find the product, then either bump quantity on an
  // existing row for that product, fill the first empty row, or append
  // a new row. No matching product -> error toast, nothing changed.
  const handleBarcodeScan = useCallback((code) => {
    const found = products.find(p => p.barcode && p.barcode === code);
    if (!found) {
      toast.error(`No product found with barcode ${code}`);
      return;
    }

    setItems(prev => {
      const existingIndex = prev.findIndex(item => item.product === found._id);
      if (existingIndex !== -1) {
        return prev.map((item, i) =>
          i === existingIndex
            ? { ...item, quantity: (Number(item.quantity) || 0) + 1 }
            : item
        );
      }

      const emptyIndex = prev.findIndex(item => !item.product);
      const filledRow = {
        product:       found._id,
        productName:   found.name,
        quantity:      1,
        purchasePrice: found.purchasePrice ?? '',
      };
      if (emptyIndex !== -1) {
        return prev.map((item, i) => (i === emptyIndex ? filledRow : item));
      }
      return [...prev, filledRow];
    });
    toast.success(`${found.name} added`);
    if (error) setError('');
  }, [products, toast, error]);

  function validate() {
    if (!supplier.trim()) return 'Supplier name is required.';
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.product)                                  return `Item ${i + 1}: Please select a product.`;
      if (!item.quantity || Number(item.quantity) < 1)    return `Item ${i + 1}: Quantity must be at least 1.`;
      if (item.purchasePrice === '' || Number(item.purchasePrice) < 0)
        return `Item ${i + 1}: Purchase price cannot be negative.`;
    }
    return null;
  }

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    try {
      setSubmitting(true);
      setError('');
      const result = await createPurchase({
        supplier:     supplierId || null,
        supplierName: supplier.trim(),
        notes:       notes.trim(),
        purchasedAt,
        items: items.map(item => ({
          product:       item.product,
          quantity:      Number(item.quantity),
          purchasePrice: Number(item.purchasePrice),
        })),
      });
      toast.success('Purchase recorded & stock updated');
      // Pricing Safety Assistant alerts (transient, never persisted server-side) —
      // shown on the page instead of navigating away immediately, so the owner
      // can act on them (Update Sale Price) before leaving.
      if (result?.pricingAlerts?.length) {
        setPricingAlerts(result.pricingAlerts);
      } else {
        navigate('/purchase-history');
      }
    } catch (err) {
      logError('usePurchaseForm.handleSubmit', err);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }, [supplier, notes, purchasedAt, items, navigate, toast]);

  const totalAmount = items.reduce((sum, item) => {
    const qty   = Number(item.quantity)      || 0;
    const price = Number(item.purchasePrice) || 0;
    return sum + qty * price;
  }, 0);

  return {
    supplier, setSupplier, supplierId, selectSupplier, typeSupplierName,
    notes, setNotes,
    purchasedAt, setPurchasedAt,
    items, addItem, removeItem, updateItem, handleBarcodeScan,
    submitting, error, totalAmount,
    handleSubmit,
    pricingAlerts,
    setPricingAlerts,
  };
}
