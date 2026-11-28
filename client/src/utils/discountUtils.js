/**
 * Client-side discount PREVIEW only — mirrors server's calcDiscount()
 * (server/utils/discountValidation.js) so the UI shows an accurate
 * estimate before submit. The server independently recomputes and
 * is the sole source of truth; this never gets trusted or sent as-is.
 */
export function calcDiscountPreview(subtotal, discountType, discountValue) {
  const value = Number(discountValue) || 0;
  const base  = Number(subtotal) || 0;

  if (discountType === 'fixed') {
    return value > 0 ? Math.min(value, base) : 0;
  }

  if (discountType === 'percentage') {
    return value > 0 && value <= 100
      ? Math.round((base * value / 100) * 100) / 100
      : 0;
  }

  return 0;
}
