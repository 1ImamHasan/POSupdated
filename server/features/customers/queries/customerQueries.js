const mongoose = require('mongoose');
const Customer = require('../model/Customer');
const Sale     = require('../../sales/model/Sale');
const { escapeRegex } = require('../../../utils/regex');
const { sanitizeSaleForRole } = require('../../auth/middleware/permissions');
const logger   = require('../../../utils/logger');

// $lookup pipeline shared by list aggregations — joins each customer
// with their non-returned sales and computes totalDue/totalPaid/totalSales/invoiceCount.
// ISS-046: The sub-pipeline uses $project early (before $limit) so only the
// three numeric fields cross the wire; this keeps memory proportional to
// the number of distinct customers, not to the total sales volume.
function withSalesLookupStage() {
  return [
    {
      $lookup: {
        from: 'sales',
        let: { cid: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$customer', '$$cid'] }, isReturned: { $ne: true } } },
          { $project: { totalAmount: 1, paidAmount: 1, dueAmount: 1 } },
        ],
        as: 'salesData',
      },
    },
    {
      $addFields: {
        totalDue:     { $sum: '$salesData.dueAmount' },
        totalPaid:    { $sum: '$salesData.paidAmount' },
        totalSales:   { $sum: '$salesData.totalAmount' },
        invoiceCount: { $size: '$salesData' },
      },
    },
    { $project: { salesData: 0 } },
  ];
}

// ISS-065: In-memory cache for customer stats to prevent running heavy aggregates on every request
let cachedStats = null;
let lastStatsFetch = 0;
const STATS_TTL_MS = 30 * 1000; // 30 seconds

async function fetchCustomerStats() {
  const now = Date.now();
  if (cachedStats && (now - lastStatsFetch) < STATS_TTL_MS) {
    return cachedStats;
  }

  // Optimize ISS-065: Instead of running Customer.aggregate with $lookup over all customers,
  // query Sale and Customer directly to compute aggregate stats with index utilization.
  const [totalCustomers, salesAgg, customersWithDueList] = await Promise.all([
    Customer.countDocuments(),
    Sale.aggregate([
      { $match: { isReturned: { $ne: true }, customer: { $ne: null } } },
      {
        $group: {
          _id: null,
          totalDueAmount:   { $sum: '$dueAmount' },
          totalSalesAmount: { $sum: '$totalAmount' },
        },
      },
    ]),
    Sale.distinct('customer', { isReturned: { $ne: true }, dueAmount: { $gt: 0 } }),
  ]);

  cachedStats = {
    totalCustomers,
    customersWithDue: Array.isArray(customersWithDueList) ? customersWithDueList.filter(Boolean).length : 0,
    totalDueAmount:   salesAgg[0]?.totalDueAmount || 0,
    totalSalesAmount: salesAgg[0]?.totalSalesAmount || 0,
  };
  lastStatsFetch = now;
  return cachedStats;
}

const getCustomers = async (req, res) => {
  try {
    // ISS-046 / ISS-053: Cap page size at 100 to prevent unbounded queries; default 20.
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip  = (page - 1) * limit;

    const { search, filter } = req.query;

    // ISS-051 & ISS-042: Ensure search is string before trimming
    const searchMatch = {};
    if (typeof search === 'string' && search.trim()) {
      const escaped = escapeRegex(search.trim());
      const prefixRegex = new RegExp(`^${escaped}`, 'i');
      const anywhereRegex = new RegExp(escaped, 'i');
      searchMatch.$or = [
        { name: prefixRegex },
        { customerId: prefixRegex },
        { phone: anywhereRegex },
        { address: anywhereRegex },
      ];
    }

    const hasDueFilter = filter === 'due' || filter === 'clear';
    const dueMatch =
      filter === 'due'   ? { totalDue: { $gt: 0 } } :
      filter === 'clear' ? { totalDue: { $lte: 0 } } :
      {};

    let data = [];
    let total = 0;

    // ISS-065: When no due filter is applied, paginate Customer documents FIRST,
    // and only join salesData for the 20 paginated customers on this page!
    if (!hasDueFilter) {
      const [customersPage, count] = await Promise.all([
        Customer.aggregate([
          { $match: searchMatch },
          { $sort: { createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
          ...withSalesLookupStage(),
        ]),
        Customer.countDocuments(searchMatch),
      ]);
      data = customersPage;
      total = count;
    } else {
      // When filtering by due status (due/clear), join is required before match
      const listResult = await Customer.aggregate([
        { $match: searchMatch },
        ...withSalesLookupStage(),
        { $match: dueMatch },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            data:  [{ $skip: skip }, { $limit: limit }],
            total: [{ $count: 'count' }],
          },
        },
      ]);
      data  = listResult[0]?.data  || [];
      total = listResult[0]?.total?.[0]?.count || 0;
    }

    // ISS-065: Fetch stats using optimized/cached aggregation
    const stats = await fetchCustomerStats();

    res.status(200).json({
      data, page, limit, total,
      totalPages: Math.ceil(total / limit),
      stats,
    });
  } catch (error) {
    logger.error({ message: 'GET CUSTOMERS ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch customers' });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    // ISS-042: Strict 24-hex pattern prevents 12-char customerIds from being misidentified as ObjectId
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
    // ISS-053: Add .lean() to Customer read
    const customer = isMongoId
      ? await Customer.findById(id).lean()
      : await Customer.findOne({ customerId: id }).lean();

    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    // ISS-036: Paginate customer sales and aggregate summary to prevent unbounded memory growth
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip  = (page - 1) * limit;

    const [totalSales, sales, summaryAgg] = await Promise.all([
      Sale.countDocuments({ customer: customer._id }),
      Sale.find({ customer: customer._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Sale.aggregate([
        { $match: { customer: customer._id, isReturned: { $ne: true } } },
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

    // ISS-036: Sanitize sales for current user role
    const sanitizedSales = sales.map(s => sanitizeSaleForRole(s, req.user?.role));

    res.status(200).json({
      customer,
      sales: sanitizedSales,
      page,
      limit,
      totalSales,
      totalPages: Math.ceil(totalSales / limit),
      summary: {
        totalSalesCount: summaryTotals.totalSalesCount,
        totalSalesAmount: summaryTotals.totalSalesAmount,
        totalPaidAmount:  summaryTotals.totalPaidAmount,
        totalDueAmount:   summaryTotals.totalDueAmount,
      },
    });
  } catch (error) {
    logger.error({ message: 'GET CUSTOMER BY ID ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch customer' });
  }
};

module.exports = { getCustomers, getCustomerById };
