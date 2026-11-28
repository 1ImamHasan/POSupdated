/*
 * Filename: src/features/sales/utils/salesHistoryUtils.js
 */

import { calcDiscountPreview } from '@/utils/discountUtils';

export function getSaleItemsSummary(sale) {
  if (!Array.isArray(sale?.items) || sale.items.length === 0) return 'No items';
  return sale.items.map(item => item?.productName || 'Unnamed item').join(', ');
}

export function getItemCount(sale) {
  return Array.isArray(sale?.items) ? sale.items.length : 0;
}

export function getTotalQuantity(sale) {
  if (!Array.isArray(sale?.items)) return 0;
  return sale.items.reduce((sum, item) => sum + Number(item?.quantity || 0), 0);
}

// FIX: discount বাদ দিয়ে total হিসাব
export function getEditComputedSubtotal(items, products) {
  if (!Array.isArray(items) || !Array.isArray(products)) return 0;
  return items.reduce((sum, item) => {
    const product  = products.find(p => p._id === item?.product);
    const price    = Number(product?.salePrice || item?.unitPrice || 0);
    const quantity = Number(item?.quantity || 0);
    return sum + price * quantity;
  }, 0);
}

export function getEditComputedTotal(items, products, discountType = 'none', discountValue = 0) {
  const subtotal = getEditComputedSubtotal(items, products);
  const discount = calcDiscountPreview(subtotal, discountType, discountValue);
  return Math.max(0, Math.round((subtotal - discount) * 100) / 100);
}

export function getEditComputedDiscount(subtotal, discountType = 'none', discountValue = 0) {
  return calcDiscountPreview(subtotal, discountType, discountValue);
}

export function getEditComputedDue(total, paidAmount) {
  const paid = Number(paidAmount || 0);
  const due  = Number(total || 0) - paid;
  return due > 0 ? due : 0;
}

export function createEmptyEditItem() {
  return { product: '', productName: '', quantity: '1', unitPrice: 0 };
}

export function createInitialEditForm() {
  return {
    items:         [],
    customerRef:   '',
    customerName:  '',
    paidAmount:    '',
    paymentMethod: 'Cash',
    discountType:  'none',   // FIX: discount state যোগ
    discountValue: '',       // FIX
  };
}

// FIX: discount map করা হচ্ছে sale থেকে
export function mapSaleToEditForm(sale) {
  return {
    items: Array.isArray(sale?.items)
      ? sale.items.map(item => ({
          product:     typeof item?.product === 'object' ? item?.product?._id : item?.product || '',
          productName: item?.productName || '',
          quantity:    String(item?.quantity ?? ''),
          unitPrice:   Number(item?.unitPrice || 0),
        }))
      : [],
    customerRef:   sale?.customer || '',
    customerName:  sale?.customerId === 'WALK-IN' ? sale?.customerName || '' : '',
    paidAmount:    String(sale?.paidAmount ?? ''),
    paymentMethod: sale?.paymentMethod || 'Cash',
    discountType:  sale?.discountType  || 'none',   // FIX
    discountValue: sale?.discountValue ? String(sale.discountValue) : '', // FIX
  };
}

// FIX: discount payload এ যোগ
export function buildUpdateSalePayload(editForm) {
  return {
    items: Array.isArray(editForm?.items)
      ? editForm.items.map(item => ({
          product:  item?.product,
          quantity: Number(item?.quantity),
        }))
      : [],
    customerRef:   editForm?.customerRef || null,
    customerName:  editForm?.customerRef ? '' : editForm?.customerName?.trim() || '',
    paidAmount:    Number(editForm?.paidAmount || 0),
    paymentMethod: editForm?.paymentMethod || 'Cash',
    discountType:  editForm?.discountType  || 'none',   // FIX
    discountValue: Number(editForm?.discountValue) || 0, // FIX
  };
}

export { formatCurrency } from '@/utils/format';
