/**
 * Shared discount calculation & validation — single source of truth.
 * Used by saleService.js (create/update) so frontend and backend
 * never drift apart on the rules.
 */

function calcDiscount(subtotal, discountType, discountValue) {
  const value = Number(discountValue) || 0;

  if (discountType === 'fixed') {
    if (value < 0) throw new Error('Discount amount cannot be negative');
    return Math.min(value, subtotal);
  }

  if (discountType === 'percentage') {
    if (value < 0 || value > 100) {
      throw new Error('Percentage discount must be between 0 and 100');
    }
    return Math.round((subtotal * value) / 100 * 100) / 100;
  }

  return 0;
}

module.exports = { calcDiscount };
