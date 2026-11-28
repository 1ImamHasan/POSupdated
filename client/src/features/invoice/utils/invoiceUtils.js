export { formatCurrency } from '@/utils/format';

export function getStatusClasses(status) {
  if (status === 'Paid')
    return 'bg-green-100 text-green-700 border border-green-200';
  if (status === 'Partial')
    return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
  return 'bg-red-100 text-red-700 border border-red-200';
}

export function getInvoiceNumber(sale) {
  if (sale?.invoiceNumber) return sale.invoiceNumber;
  if (!sale?._id) return 'N/A';
  return `#${sale._id.slice(-6).toUpperCase()}`;
}

export function getFormattedDate(sale) {
  if (!sale?.createdAt) return '-';
  return new Date(sale.createdAt).toLocaleString();
}

export function getInvoiceItems(sale) {
  return Array.isArray(sale?.items) ? sale.items : [];
}

export function getInvoiceItemCount(sale, items) {
  if (sale?.itemCount) return Number(sale.itemCount);
  return items.length;
}

export function getInvoiceTotalQuantity(sale, items) {
  if (sale?.totalQuantity) return Number(sale.totalQuantity);
  return items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}
