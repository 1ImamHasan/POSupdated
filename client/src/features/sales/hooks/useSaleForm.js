import { getErrorMessage } from '@/utils/error';
import { useEffect, useMemo, useState } from 'react';
import { createSale } from '@/features/sales/api/salesApi';
import { getDueAmount } from '@/utils/saleUtils';
import { useToast } from '@/context/ToastContext';
import useCart from './useCart';

export default function useSaleForm(products, fetchProducts) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [walkInName, setWalkInName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [quantity, setQuantity] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [showWalkInDueConfirm, setShowWalkInDueConfirm] = useState(false);
  const [completedSale, setCompletedSale] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [lastAddedProductId, setLastAddedProductId] = useState('');
  const toast = useToast();

  const {
    cartItems,
    cartTotal,
    subtotalAmount,
    totalItems,
    discountType,
    discountValue,
    discountAmount,
    setDiscountValue,
    handleDiscountTypeChange,
    getAvailableStock,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // selectedCustomerId সিলেক্ট হলে walkInName ক্লিয়ার করো — render-time adjustment
  const [prevSelectedCustomerId, setPrevSelectedCustomerId] =
    useState(selectedCustomerId);
  if (selectedCustomerId !== prevSelectedCustomerId) {
    setPrevSelectedCustomerId(selectedCustomerId);
    if (selectedCustomerId) setWalkInName('');
  }

  // discount পরিবর্তন হলে paid amount রিসেট করো — render-time adjustment
  const [prevDiscountKey, setPrevDiscountKey] = useState(
    `${discountType}:${discountAmount}`
  );
  const discountKey = `${discountType}:${discountAmount}`;
  if (discountKey !== prevDiscountKey) {
    setPrevDiscountKey(discountKey);
    setPaidAmount('');
  }

  const selectedProduct = useMemo(
    () => products.find(p => p._id === selectedProductId) || null,
    [products, selectedProductId]
  );

  useEffect(() => {
    try {
      const savedPrefill = sessionStorage.getItem('sales_prefill_customer');
      if (savedPrefill) {
        sessionStorage.removeItem('sales_prefill_customer');
        setWalkInName(savedPrefill);
      }
    } catch {
      // sessionStorage not available
    }
  }, []);

  function handleAddToCart() {
    if (!selectedProduct) {
      setError('Please select a product.');
      return;
    }
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setError('Enter a valid quantity.');
      return;
    }

    const available = getAvailableStock(products, selectedProductId);
    if (qty > available) {
      setError(`Only ${available} item(s) available in stock.`);
      return;
    }

    addToCart(selectedProduct, qty);
    setLastAddedProductId(selectedProductId);
    setSelectedProductId('');
    setQuantity('');
    setError('');
  }

  function resetFullForm() {
    setSelectedProductId('');
    setSelectedCustomerId('');
    setWalkInName('');
    setPaymentMethod('Cash');
    setQuantity('');
    setPaidAmount('');
    setError('');
    clearCart();
  }

  const currentLineTotal = selectedProduct
    ? (Number(quantity) || 0) * (selectedProduct.salePrice || 0)
    : 0;

  const calculatedDue = getDueAmount(cartTotal, paidAmount);

  async function handleSubmit(e) {
    if (e?.preventDefault) e.preventDefault();

    if (cartItems.length === 0) {
      setError('Please add at least one product to the cart.');
      return;
    }

    if (discountType === 'fixed') {
      const val = Number(discountValue) || 0;
      if (val < 0) {
        setError('Discount amount cannot be negative.');
        return;
      }
      if (val >= subtotalAmount) {
        setError('Discount cannot be equal to or greater than subtotal.');
        return;
      }
    }

    const numPaid = Number(paidAmount || 0);
    if (!selectedCustomerId && numPaid < cartTotal) {
      setShowWalkInDueConfirm(true);
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      // ISS-071: Capture created sale to present receipt / invoice action
      const created = await createSale({
        items: cartItems.map(item => ({
          product: item.productId,
          quantity: Number(item.quantity),
        })),
        customerRef: selectedCustomerId || null,
        customerName: selectedCustomerId ? '' : walkInName.trim(),
        paymentMethod,
        paidAmount: Number(paidAmount || 0),
        discountType,
        discountValue: Number(discountValue) || 0,
      });
      resetFullForm();
      setCompletedSale(created);
      toast.success('Sale recorded successfully');
      await fetchProducts();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return {
    selectedProductId,
    setSelectedProductId,
    selectedCustomerId,
    setSelectedCustomerId,
    walkInName,
    setWalkInName,
    paymentMethod,
    setPaymentMethod,
    quantity,
    setQuantity,
    paidAmount,
    setPaidAmount,
    cartItems,
    cartTotal,
    subtotalAmount,
    totalItems,
    discountType,
    discountValue,
    discountAmount,
    setDiscountValue,
    handleDiscountTypeChange,
    selectedProduct,
    currentLineTotal,
    calculatedDue,
    submitting,
    error,
    lastAddedProductId,
    showWalkInDueConfirm,
    setShowWalkInDueConfirm,
    completedSale,
    setCompletedSale,
    getAvailableStock: id => getAvailableStock(products, id),
    handleAddToCart,
    handleRemoveCartItem: removeFromCart,
    handleUpdateQuantity: updateQuantity,
    handleClearCart: clearCart,
    handleSubmit,
    resetFullForm,
  };
}
