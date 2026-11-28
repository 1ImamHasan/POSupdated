/**
 * Shared formatting utilities
 */

export function formatCurrency(amount, currencySymbol = '৳') {
  return `${currencySymbol} ${Number(amount || 0).toLocaleString('en-BD', {
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-GB');
}
