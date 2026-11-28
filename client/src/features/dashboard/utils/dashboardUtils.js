export { formatCurrency } from '@/utils/format';

export function getSummaryMessage({
  netProfit,
  totalDue,
  lowStock,
  totalSales,
  totalExpense,
}) {
  if (totalSales === 0 && totalExpense === 0) {
    return 'Welcome! Start by adding products and recording your first sale.';
  }

  if (totalSales === 0 && totalExpense > 0) {
    return 'Expenses recorded but no sales yet. Start selling to generate revenue.';
  }

  if (netProfit < 0 && totalDue > 0 && lowStock > 0) {
    return 'Business needs attention — running at a loss, dues pending, and stock is low.';
  }

  if (netProfit < 0 && totalDue > 0) {
    return 'Currently at a loss. Collecting dues and reducing expenses will help recover.';
  }

  if (netProfit < 0 && lowStock > 0) {
    return 'Running at a loss with low stock. Review pricing and restock soon.';
  }

  if (netProfit < 0) {
    return 'Expenses are exceeding profit. Review your costs and pricing strategy.';
  }

  if (netProfit === 0) {
    return 'Breaking even. Small improvements in margin or cost can push into profit.';
  }

  const dueRatio = totalDue / (totalSales || 1);
  if (netProfit > 0 && dueRatio >= 0.3) {
    return 'Good profit, but a large portion of sales is still unpaid. Focus on due collection.';
  }

  if (netProfit > 0 && lowStock > 0) {
    return 'Business is profitable. Restock low items to avoid missing future sales.';
  }

  if (netProfit > 0 && totalDue > 0) {
    return 'Profitable with some pending dues. Collecting them will strengthen cash flow.';
  }

  return 'Business is running smoothly. Profit is healthy, dues are clear, and stock is good.';
}

export function getStockLevel(stock, threshold = 5) {
  if (stock <= 0) return 'critical';
  if (stock <= threshold) return 'low';
  if (stock <= threshold * 2) return 'warning';
  return 'good';
}
