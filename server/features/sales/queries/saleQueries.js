const logger = require('../../../utils/logger');
const Sale   = require('../model/Sale');
const { sanitizeSaleForRole } = require('../../auth/middleware/permissions');
const { escapeRegex }         = require('../../../utils/regex');
const {
  resolveDhakaDateRange,
  getDhakaStartOfDay,
  getDhakaEndOfDay,
} = require('../../../utils/dateUtils');

const getSales = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    // ISS-053: Cap limit at 100 to avoid oversized payloads and memory exhaustion
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip  = (page - 1) * limit;

    const filter = {};
    const rawPaymentStatus = typeof req.query.paymentStatus === 'string' ? req.query.paymentStatus : '';
    if (rawPaymentStatus) {
      const statuses = rawPaymentStatus.split(',').map(s => s.trim()).filter(Boolean);
      if (statuses.length > 0) {
        filter.paymentStatus = { $in: statuses };
      }
    }

    // ISS-031: Summary metrics must exclude returned sales unless explicitly filtering for Returned
    const summaryFilter = { ...filter };
    const isExplicitReturned = rawPaymentStatus && rawPaymentStatus.split(',').map(s => s.trim()).includes('Returned');
    if (!isExplicitReturned) {
      summaryFilter.isReturned = { $ne: true };
    }

    // ISS-053: Add .lean() to avoid hydrating heavy Mongoose documents with nested lot breakdowns
    const [sales, total, summaryAgg] = await Promise.all([
      Sale.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Sale.countDocuments(filter),
      // Summary must reflect the entire filtered dataset, not just the
      // current page — computed independently of skip/limit.
      Sale.aggregate([
        { $match: summaryFilter },
        { $group: {
          _id: null,
          totalSalesCount:  { $sum: 1 },
          totalSalesAmount: { $sum: '$totalAmount' },
          totalPaidAmount:  { $sum: '$paidAmount' },
          totalDueAmount:   { $sum: '$dueAmount' },
        }},
      ]),
    ]);

    const summaryTotals = summaryAgg[0] || {
      totalSalesCount: 0,
      totalSalesAmount: 0,
      totalPaidAmount: 0,
      totalDueAmount: 0,
    };

    // ISS-036: Sanitize sales for current user's role (strip costs/profits for staff/cashier)
    const sanitizedSales = sales.map(s => sanitizeSaleForRole(s, req.user?.role));

    res.status(200).json({
      data: sanitizedSales,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      summary: {
        totalSalesCount:  summaryTotals.totalSalesCount || 0,
        totalSalesAmount: summaryTotals.totalSalesAmount || 0,
        totalPaidAmount:  summaryTotals.totalPaidAmount || 0,
        totalDueAmount:   summaryTotals.totalDueAmount || 0,
      },
    });
  } catch (error) {
    logger.error({ message: 'GET SALES ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch sales' });
  }
};

const getSingleSale = async (req, res) => {
  try {
    // ISS-053: Add .lean() to single-sale fetch
    const sale = await Sale.findById(req.params.id).lean();
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.status(200).json(sanitizeSaleForRole(sale, req.user?.role));
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid sale ID: ${error.value}` });
    }
    logger.error({ message: 'GET SINGLE SALE ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch sale' });
  }
};

const getDueList = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    // ISS-053: Cap limit at 100 instead of 1000
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const data  = await Sale.find({ paymentStatus: { $in: ['Due', 'Partial'] } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    res.json({ data: data.map(s => sanitizeSaleForRole(s, req.user?.role)) });
  } catch (err) {
    logger.error({ message: 'GET DUE LIST ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch due sales' });
  }
};

const getSaleInvoice = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).lean();
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sanitizeSaleForRole(sale, req.user?.role));
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: `Invalid sale ID: ${err.value}` });
    }
    logger.error({ message: 'GET INVOICE ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch invoice' });
  }
};

const getDueReport = async (req, res) => {
  try {
    const { filterType = 'all', startDate, endDate, search } = req.query;

    const match = { dueAmount: { $gt: 0 }, isReturned: { $ne: true } };

    let rangeStart = null;
    let rangeEnd = null;
    const now = new Date();

    if (filterType === 'today') {
      rangeStart = getDhakaStartOfDay(now);
      rangeEnd   = getDhakaEndOfDay(now);
    } else if (filterType === 'week') {
      const past7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      rangeStart = getDhakaStartOfDay(past7);
      rangeEnd   = getDhakaEndOfDay(now);
    } else if (filterType === 'month') {
      const past30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      rangeStart = getDhakaStartOfDay(past30);
      rangeEnd   = getDhakaEndOfDay(now);
    } else if (filterType === 'custom' && startDate && endDate) {
      rangeStart = getDhakaStartOfDay(startDate);
      rangeEnd   = getDhakaEndOfDay(endDate);
    } else if (startDate || endDate) {
      if (startDate) rangeStart = getDhakaStartOfDay(startDate);
      if (endDate)   rangeEnd   = getDhakaEndOfDay(endDate);
    }

    if (rangeStart || rangeEnd) {
      match.createdAt = {};
      if (rangeStart) match.createdAt.$gte = rangeStart;
      if (rangeEnd)   match.createdAt.$lte = rangeEnd;
    }

    const pipeline = [
      { $match: match },
      {
        $group: {
          _id: { $ifNull: ['$customerId', 'WALK-IN'] },
          customerId:      { $first: '$customerId' },
          customerName:    { $first: '$customerName' },
          customerPhone:   { $first: '$customerPhone' },
          customerMongoId: { $first: '$customer' },
          totalDue:         { $sum: '$dueAmount' },
          totalPaid:        { $sum: '$paidAmount' },
          totalSalesAmount: { $sum: '$totalAmount' },
          totalSalesCount:  { $sum: 1 },
          lastSaleDate:     { $max: '$createdAt' },
        },
      },
      { $sort: { totalDue: -1 } },
    ];

    if (search && typeof search === 'string' && search.trim()) {
      // ISS-032: Escape regex characters to prevent SyntaxError and ReDoS
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      pipeline.push({
        $match: {
          $or: [
            { customerId: regex },
            { customerName: regex },
            { customerPhone: regex },
          ],
        },
      });
    }

    const customers = await Sale.aggregate(pipeline);

    const summary = customers.reduce(
      (acc, c) => {
        acc.totalDueAmount  += c.totalDue;
        acc.totalPaidAmount += c.totalPaid;
        return acc;
      },
      { totalDueAmount: 0, totalPaidAmount: 0 }
    );

    res.json({
      customers,
      summary: {
        totalDueCustomers: customers.length,
        totalDueAmount: summary.totalDueAmount,
        totalPaidAmount: summary.totalPaidAmount,
      },
    });
  } catch (err) {
    logger.error({ message: 'GET DUE REPORT ERROR', error: err.message });
    res.status(500).json({ message: 'Failed to fetch due report' });
  }
};

module.exports = { getSales, getSingleSale, getDueList, getSaleInvoice, getDueReport };
