const Sale    = require('../model/Sale');
const Expense = require('../../expenses/model/Expense');
const logger  = require('../../../utils/logger');
const {
  resolveDhakaDateRange,
  getDhakaStartOfDay,
  getDhakaEndOfDay,
} = require('../../../utils/dateUtils');

// FIX: Returned sale বাদ দেওয়ার জন্য base match এবং Asia/Dhaka timezone-based boundary
function buildMatchStage(startDate, endDate) {
  const match = { isReturned: { $ne: true } }; // FIX: returned sale বাদ
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = getDhakaStartOfDay(startDate);
    if (endDate)   match.createdAt.$lte = getDhakaEndOfDay(endDate);
  }
  return match;
}

const getSalesSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const matchStage = buildMatchStage(startDate, endDate);

    const [salesStats, recentSales, topProducts] = await Promise.all([
      Sale.aggregate([
        { $match: matchStage },
        { $group: {
          _id: null,
          totalRevenue:  { $sum: '$totalAmount' },
          totalProfit:   { $sum: '$grossProfit' },
          totalDue:      { $sum: '$dueAmount' },
          totalPaid:     { $sum: '$paidAmount' },
          totalSales:    { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' },
        }},
      ]),
      Sale.find(matchStage)
        .sort({ createdAt: -1 })
        .limit(10)
        .select('customerName totalAmount dueAmount paymentStatus createdAt')
        .lean(),
      Sale.aggregate([
        { $match: matchStage },
        { $unwind: '$items' },
        { $match: { 'items.quantity': { $gt: 0 } } },
        { $group: {
          _id:         '$items.product',
          productName: { $first: '$items.productName' },
          totalQty:    { $sum: '$items.quantity' },
          totalSales:  { $sum: '$items.lineTotal' },
        }},
        { $sort: { totalQty: -1 } },
        { $limit: 5 },
      ]),
    ]);

    res.json({
      summary:     salesStats[0] || { totalRevenue: 0, totalProfit: 0, totalDue: 0, totalPaid: 0, totalSales: 0, avgOrderValue: 0 },
      recentSales,
      topProducts,
    });
  } catch (err) {
    logger.error({ message: 'STATS SUMMARY ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
};

const getSalesTrend = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // FIX: returned sale বাদ
    const saleMatch = { createdAt: { $gte: sixMonthsAgo }, isReturned: { $ne: true } };

    const [salesTrend, expenseTrend] = await Promise.all([
      Sale.aggregate([
        { $match: saleMatch },
        { $group: {
          _id: {
            year:  { $year:  { date: '$createdAt', timezone: 'Asia/Dhaka' } },
            month: { $month: { date: '$createdAt', timezone: 'Asia/Dhaka' } },
          },
          revenue:     { $sum: '$totalAmount' },
          totalProfit: { $sum: '$grossProfit' },
          count:       { $sum: 1 },
        }},
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Expense.aggregate([
        { $match: { expenseDate: { $gte: sixMonthsAgo } } },
        { $group: {
          _id: {
            year:  { $year:  { date: '$expenseDate', timezone: 'Asia/Dhaka' } },
            month: { $month: { date: '$expenseDate', timezone: 'Asia/Dhaka' } },
          },
          amount: { $sum: '$amount' },
        }},
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    res.json({ salesTrend, expenseTrend });
  } catch (err) {
    logger.error({ message: 'STATS TREND ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch trend data' });
  }
};

const getSalesReports = async (req, res) => {
  try {
    const { filterType, startDate: rawStartDate, endDate: rawEndDate } = req.query;

    let startDate = rawStartDate;
    let endDate   = rawEndDate;

    if (filterType && filterType !== 'all' && filterType !== 'custom') {
      const resolved = resolveDhakaDateRange(filterType);
      if (resolved) {
        startDate = resolved.start;
        endDate   = resolved.end;
      }
    }

    // FIX: returned sale বাদ
    const match = { isReturned: { $ne: true } };
    const expenseMatch = {};

    if (startDate || endDate) {
      match.createdAt = {};
      expenseMatch.expenseDate = {};
      if (startDate) {
        const start = startDate instanceof Date ? startDate : getDhakaStartOfDay(startDate);
        match.createdAt.$gte          = start;
        expenseMatch.expenseDate.$gte = start;
      }
      if (endDate) {
        const end = endDate instanceof Date ? endDate : getDhakaEndOfDay(endDate);
        match.createdAt.$lte          = end;
        expenseMatch.expenseDate.$lte = end;
      }
    }

    const [salesStats, topProducts, expenseStats] = await Promise.all([
      Sale.aggregate([
        { $match: match },
        { $group: {
          _id:              null,
          totalSales:       { $sum: '$totalAmount' },
          totalPaid:        { $sum: '$paidAmount' },
          totalDue:         { $sum: '$dueAmount' },
          totalGrossProfit: { $sum: '$grossProfit' },
          totalSalesCount:  { $sum: 1 },
        }},
      ]),
      Sale.aggregate([
        { $match: match },
        { $unwind: '$items' },
        { $match: { 'items.quantity': { $gt: 0 } } },
        { $group: {
          _id:         '$items.product',
          productName: { $first: '$items.productName' },
          totalQty:    { $sum: '$items.quantity' },
          totalSales:  { $sum: '$items.lineTotal' },
          totalProfit: { $sum: '$items.lineProfit' },
        }},
        { $sort: { totalQty: -1 } },
        { $limit: 10 },
      ]),
      Expense.aggregate([
        { $match: expenseMatch },
        { $group: {
          _id:          null,
          totalExpense: { $sum: '$amount' },
        }},
      ]),
    ]);

    const stats    = salesStats[0]   || { totalSales: 0, totalPaid: 0, totalDue: 0, totalGrossProfit: 0, totalSalesCount: 0 };
    const expenses = expenseStats[0] || { totalExpense: 0 };

    res.json({
      ...stats,
      totalExpense: expenses.totalExpense,
      netProfit:    stats.totalGrossProfit - expenses.totalExpense,
      topProducts,
    });
  } catch (err) {
    logger.error({ message: 'REPORTS ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch reports' });
  }
};

module.exports = { getSalesSummary, getSalesTrend, getSalesReports };
