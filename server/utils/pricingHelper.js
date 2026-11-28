// Centralized pricing/margin calculation for the Pricing Safety Assistant.
// Pure functions only — no DB access, no side effects. All Sale Price
// decisions remain manual; this module never writes to Product.

const MARGIN_STATUS = {
  EXCELLENT:  'excellent',
  GOOD:       'good',
  LOW:        'low',
  VERY_LOW:   'very_low',
  LOSS:       'loss',
};

const MARGIN_LABELS = {
  [MARGIN_STATUS.EXCELLENT]: 'Excellent Margin',
  [MARGIN_STATUS.GOOD]:      'Good Margin',
  [MARGIN_STATUS.LOW]:       'Low Margin',
  [MARGIN_STATUS.VERY_LOW]:  'Very Low Margin',
  [MARGIN_STATUS.LOSS]:      'Selling at a Loss',
};

// Margin thresholds, in descending order. Each entry's `min` is the
// inclusive lower bound (in %) for that status.
const MARGIN_THRESHOLDS = [
  { min: 25, status: MARGIN_STATUS.EXCELLENT },
  { min: 20, status: MARGIN_STATUS.GOOD },
  { min: 15, status: MARGIN_STATUS.LOW },
  { min: 0,  status: MARGIN_STATUS.VERY_LOW },
  { min: -Infinity, status: MARGIN_STATUS.LOSS },
];

function round2(n) {
  return Math.round(n * 100) / 100;
}

// Given a cost and a sale price, compute profit amount, profit % (markup),
// and a status label.
//
// Uses Markup (profit / cost), not accounting Margin (profit / salePrice) —
// this app's users are shopkeepers, not accountants. A shopkeeper thinks
// "I bought at 100, I'll add 20% and sell at 120" (markup), not "I want
// 20% of revenue as profit" (margin). Field name `marginPercent` is kept
// for API/DB stability, but the value and all UI-facing labels represent
// Markup / Profit %, not accounting margin.
function calculatePricing(cost, salePrice) {
  const numericCost  = Number(cost) || 0;
  const numericPrice = Number(salePrice) || 0;

  const profitAmount = round2(numericPrice - numericCost);
  // Avoid divide-by-zero: if cost is 0, markup % is undefined (any profit
  // is "infinite" markup) — treat as the top bucket by using a large
  // sentinel so it still resolves to 'excellent' when profit > 0, or the
  // loss bucket when profit <= 0, rather than throwing.
  let marginPercent;
  if (numericCost > 0) {
    marginPercent = round2((profitAmount / numericCost) * 100);
  } else {
    marginPercent = profitAmount > 0 ? Infinity : 0;
  }

  const status = MARGIN_THRESHOLDS.find(t => marginPercent >= t.min).status;

  return {
    cost: numericCost,
    salePrice: numericPrice,
    profitAmount,
    marginPercent: Number.isFinite(marginPercent) ? marginPercent : null,
    status,
    statusLabel: MARGIN_LABELS[status],
  };
}

// Compares latest purchase cost against the current sale price and
// returns an alert descriptor, or null if no alert is warranted
// (cost === salePrice — no actionable signal either way).
function comparePricing(latestCost, currentSalePrice) {
  const numericCost  = Number(latestCost) || 0;
  const numericPrice = Number(currentSalePrice) || 0;

  if (numericCost === numericPrice) return null;

  const pricing = calculatePricing(numericCost, numericPrice);

  if (numericCost > numericPrice) {
    return {
      type: 'warning',
      reason: 'cost_increased',
      message: 'Current sale price is lower than the latest purchase cost. Selling future stock may result in a loss.',
      ...pricing,
    };
  }

  return {
    type: 'info',
    reason: 'cost_decreased',
    message: 'Purchase cost has decreased. You may reduce the sale price to stay competitive.',
    ...pricing,
  };
}

module.exports = {
  MARGIN_STATUS,
  MARGIN_LABELS,
  MARGIN_THRESHOLDS,
  calculatePricing,
  comparePricing,
};
