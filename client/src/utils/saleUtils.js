/**
 * Shared sale utility functions
 */

export function getProductSummary(sale) {
  const items = sale?.items;
  if (!Array.isArray(items) || items.length === 0) return 'No items';
  if (items.length === 1) return items[0].productName || 'Product';
  if (items.length === 2) return items.map(i => i.productName).join(', ');
  return `${items[0].productName}, ${items[1].productName} +${items.length - 2} more`;
}

export function getCartTotal(cartItems = []) {
  return cartItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);
}

export function getTotalItems(cartItems = []) {
  return cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

export function getDueAmount(total, paid) {
  const t = Number(total || 0);
  const p = Number(paid || 0);
  if (!t || Number.isNaN(p) || p < 0) return t;
  return Math.max(0, t - p);
}
