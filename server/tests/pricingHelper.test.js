const {
  calculatePricing,
  comparePricing,
  MARGIN_STATUS,
} = require('../utils/pricingHelper');

// Pure-function tests — no DB connection needed, unlike the other suites.

describe('calculatePricing', () => {
  it('matches the spec example: cost 130, price 160 -> profit 30, 23.08%', () => {
    const result = calculatePricing(130, 160);
    expect(result.profitAmount).toBe(30);
    expect(result.marginPercent).toBe(23.08);
    expect(result.status).toBe(MARGIN_STATUS.GOOD);
  });

  it('uses Markup (profit/cost), not accounting Margin (profit/price)', () => {
    // cost 100, price 120 -> markup 20% (not 16.67% margin-on-price)
    const result = calculatePricing(100, 120);
    expect(result.marginPercent).toBe(20);
  });

  it.each([
    [100, 125, 25, 'excellent'],
    [100, 124, 24, 'good'],
    [100, 120, 20, 'good'],
    [100, 119, 19, 'low'],
    [100, 115, 15, 'low'],
    [100, 114, 14, 'very_low'],
    [100, 100, 0,  'very_low'],
    [100, 99,  -1, 'loss'],
    [100, 90,  -10,'loss'],
  ])('cost=%i price=%i -> margin=%i%% status=%s', (cost, price, expectedMargin, expectedStatus) => {
    const result = calculatePricing(cost, price);
    expect(result.marginPercent).toBe(expectedMargin);
    expect(result.status).toBe(expectedStatus);
  });

  it('handles zero cost without throwing, treats any profit as excellent', () => {
    const result = calculatePricing(0, 50);
    expect(result.profitAmount).toBe(50);
    expect(result.marginPercent).toBeNull();
    expect(result.status).toBe(MARGIN_STATUS.EXCELLENT);
  });

  it('handles zero cost and zero price without throwing', () => {
    const result = calculatePricing(0, 0);
    expect(result.profitAmount).toBe(0);
    expect(result.marginPercent).toBe(0);
    expect(result.status).toBe(MARGIN_STATUS.VERY_LOW);
  });

  it('rounds profit and margin to 2 decimal places', () => {
    // cost 33.333, price 50 -> profit rounds to 16.67,
    // margin = 16.67/33.333*100 = 50.0105... -> rounds to 50.01
    const result = calculatePricing(33.333, 50);
    expect(result.profitAmount).toBe(16.67);
    expect(result.marginPercent).toBe(50.01);
  });
});

describe('comparePricing', () => {
  it('returns a warning when latest cost exceeds current sale price', () => {
    const alert = comparePricing(150, 130);
    expect(alert.type).toBe('warning');
    expect(alert.reason).toBe('cost_increased');
    expect(alert.status).toBe(MARGIN_STATUS.LOSS);
  });

  it('returns info when latest cost drops below current sale price', () => {
    const alert = comparePricing(100, 130);
    expect(alert.type).toBe('info');
    expect(alert.reason).toBe('cost_decreased');
  });

  it('returns null when cost equals sale price (no actionable signal)', () => {
    expect(comparePricing(130, 130)).toBeNull();
  });
});
