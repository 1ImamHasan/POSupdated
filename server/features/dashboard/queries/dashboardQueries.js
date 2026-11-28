const Sale     = require('../../sales/model/Sale');
const Product  = require('../../products/model/Product');
const Expense  = require('../../expenses/model/Expense');
const Setting  = require('../../settings/model/Setting');
const logger   = require('../../../utils/logger');
const { getDhakaPastDays, TIMEZONE } = require('../../../utils/dateUtils');

const CHART_DAYS = 30; // month range; week/today derived from same buckets

const getDashboardSummary = async (req, res) => {
  try {
    const days = getDhakaPastDays(CHART_DAYS);
    const chartStart = days[0].date;

    const [
      overallFacetResult,
      dailyBuckets,
      settings,
      products,
      expenseAgg,
    ] = await Promise.all([
      // All-time totals + recent sales (returned sales excluded — matches Reports behavior)
      Sale.aggregate([
        { $match: { isReturned: { $ne: true } } },
        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,
                  totalSales:       { $sum: '$totalAmount' },
                  totalDue:         { $sum: '$dueAmount' },
                  totalGrossProfit: { $sum: '$grossProfit' },
                  totalSalesCount:  { $sum: 1 },
                  paidSalesCount:   { $sum: { $cond: [{ $eq: ['$dueAmount', 0] }, 1, 0] } },
                  dueSalesCount:    { $sum: { $cond: [{ $gt: ['$dueAmount', 0] }, 1, 0] } },
                },
              },
            ],
            recentSales: [
              { $sort: { createdAt: -1 } },
              { $limit: 5 },
              { $project: { customerName: 1, totalAmount: 1, dueAmount: 1, createdAt: 1 } },
            ],
          },
        },
      ]),

      // Last 30 days, grouped per day in Asia/Dhaka (also used to derive "today")
      Sale.aggregate([
        { $match: { isReturned: { $ne: true }, createdAt: { $gte: chartStart } } },
        {
          $group: {
            _id: {
              y: { $year:       { date: '$createdAt', timezone: 'Asia/Dhaka' } },
              m: { $month:      { date: '$createdAt', timezone: 'Asia/Dhaka' } },
              d: { $dayOfMonth: { date: '$createdAt', timezone: 'Asia/Dhaka' } },
            },
            revenue: { $sum: '$totalAmount' },
            profit:  { $sum: '$grossProfit' },
            due:     { $sum: '$dueAmount' },
            count:   { $sum: 1 },
          },
        },
      ]),

      Setting.findOne(),
      Product.find().select('name category barcode stock').lean(),
      Expense.aggregate([
        { $group: { _id: null, totalExpense: { $sum: '$amount' }, expenseCount: { $sum: 1 } } },
      ]),
    ]);

    // ---- Overall totals ----
    const totals = overallFacetResult[0]?.totals?.[0] || {
      totalSales: 0, totalDue: 0, totalGrossProfit: 0,
      totalSalesCount: 0, paidSalesCount: 0, dueSalesCount: 0,
    };
    const recentSales = overallFacetResult[0]?.recentSales || [];

    const expenseTotals = expenseAgg[0] || { totalExpense: 0, expenseCount: 0 };
    const netProfit = totals.totalGrossProfit - expenseTotals.totalExpense;

    // ---- Products / low stock ----
    const lowStockThreshold = Number(settings?.lowStockThreshold ?? 5);
    const totalProducts = products.length;
    const totalStockQty = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    const lowStockProducts = products.filter(p => Number(p.stock || 0) <= lowStockThreshold);

    // ---- Daily buckets -> chart ranges + today in Asia/Dhaka ----
    const bucketMap = new Map();
    dailyBuckets.forEach(b => {
      const key = `${b._id.y}-${b._id.m}-${b._id.d}`;
      bucketMap.set(key, { revenue: b.revenue, profit: b.profit, due: b.due, count: b.count });
    });

    const monthChart = days.map(d => {
      const entry = bucketMap.get(d.key) || { revenue: 0, profit: 0, due: 0, count: 0 };
      return {
        label: d.date.toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short' }),
        revenue: entry.revenue,
        profit: entry.profit,
        expense: 0, // wired later if needed
      };
    });

    const weekChart = days.slice(-7).map(d => {
      const entry = bucketMap.get(d.key) || { revenue: 0, profit: 0, due: 0, count: 0 };
      return {
        label: d.date.toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka', weekday: 'short', day: 'numeric' }),
        revenue: entry.revenue,
        profit: entry.profit,
        expense: 0,
      };
    });

    const todayItem = days[days.length - 1];
    const todayEntry = bucketMap.get(todayItem.key) || { revenue: 0, profit: 0, due: 0, count: 0 };
    const todayChart = [{
      label: todayItem.date.toLocaleDateString('en-BD', { timeZone: 'Asia/Dhaka', weekday: 'short', day: 'numeric' }),
      revenue: todayEntry.revenue,
      profit: todayEntry.profit,
      expense: 0,
    }];

    res.json({
      today: {
        salesCount: todayEntry.count,
        revenue: todayEntry.revenue,
        profit: todayEntry.profit,
        due: todayEntry.due,
      },
      overall: {
        totalProducts,
        totalStockQty,
        lowStock: lowStockProducts.length,
        lowStockThreshold,
        totalSales: totals.totalSales,
        totalSalesCount: totals.totalSalesCount,
        totalDue: totals.totalDue,
        dueSalesCount: totals.dueSalesCount,
        totalExpense: expenseTotals.totalExpense,
        totalExpenseCount: expenseTotals.expenseCount,
        totalGrossProfit: totals.totalGrossProfit,
        netProfit,
        paidSalesCount: totals.paidSalesCount,
      },
      recentSales,
      lowStockProducts,
      chart: { today: todayChart, week: weekChart, month: monthChart },
    });
  } catch (err) {
    logger.error({ message: 'DASHBOARD SUMMARY ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch dashboard summary' });
  }
};

module.exports = { getDashboardSummary };
