const mongoose = require('mongoose');
const logger   = require('../../../utils/logger');
const env      = require('../../../config/env');
const Purchase    = require('../model/Purchase');
const Product     = require('../../products/model/Product');
const PurchaseLot = require('../model/PurchaseLot');
const { createLotAndUpdateProduct, releaseLotsForPurchase } = require('./lotService');
const { comparePricing } = require('../../../utils/pricingHelper');
const {
  executeWithTransaction,
  isTransactionConflict,
  TransactionAbortError,
} = require('../../../utils/transactionHelper');

function calcTotal(items) {
  return Math.round(items.reduce((sum, i) => sum + i.lineTotal, 0) * 100) / 100;
}

const createPurchase = async (req, res) => {
  try {
    const result = await executeWithTransaction(async (session) => {
      const { supplier, supplierName, items, notes, purchasedAt } = req.body;
      if (!items || !Array.isArray(items) || items.length === 0) {
        throw new TransactionAbortError('Items are required', 400);
      }

      const productIds = items.map(i => i.product?.toString());
      if (new Set(productIds).size !== productIds.length) {
        throw new TransactionAbortError('Duplicate products in purchase. Combine quantities.', 400);
      }

      const purchaseId    = new mongoose.Types.ObjectId();
      const purchaseDate  = purchasedAt ? new Date(purchasedAt) : new Date();
      const finalItems    = [];
      const pricingAlerts  = [];

      const sessionOpt = session ? { session } : {};

      for (const item of items) {
        if (!item.product) {
          throw new TransactionAbortError('Product ID is required for each item', 400);
        }
        if (!item.quantity || Number(item.quantity) < 1) {
          throw new TransactionAbortError('Quantity must be at least 1', 400);
        }
        if (item.purchasePrice === undefined || Number(item.purchasePrice) < 0) {
          throw new TransactionAbortError('Purchase price cannot be negative', 400);
        }

        const product = await Product.findById(item.product, null, sessionOpt);
        if (!product) {
          throw new TransactionAbortError('Product not found: ' + item.product, 404);
        }

        const qty   = Number(item.quantity);
        const price = Number(item.purchasePrice);

        // ISS-048: Guard against NaN/Infinity from non-numeric inputs that
        // pass the basic >= 0 check above but are not finite numbers.
        if (!Number.isFinite(qty) || qty < 1) {
          throw new TransactionAbortError('Quantity must be a valid positive number', 400);
        }
        if (!Number.isFinite(price) || price < 0) {
          throw new TransactionAbortError('Purchase price must be a valid non-negative number', 400);
        }

        await createLotAndUpdateProduct(product, qty, price, purchaseId, purchaseDate, session);

        // Pricing Safety Assistant: read-only comparison, never mutates Sale Price.
        const alert = comparePricing(product.purchasePrice, product.salePrice);
        if (alert) {
          pricingAlerts.push({
            product:     product._id,
            productName: product.name,
            ...alert,
          });
        }

        finalItems.push({
          product:       product._id,
          productName:   product.name,
          quantity:      qty,
          purchasePrice: price,
          lineTotal:     Math.round(qty * price * 100) / 100,
        });
      }

      const [purchase] = await Purchase.create([{
        _id:          purchaseId,
        supplier:     supplier || null,
        supplierName: supplierName?.trim() || 'Unknown',
        items:       finalItems,
        totalAmount: calcTotal(finalItems),
        notes:       notes?.trim() || '',
        purchasedAt: purchaseDate,
        createdBy:   req.user?._id || null,
      }], sessionOpt);

      return { ...purchase.toObject(), pricingAlerts };
    });

    res.status(201).json(result);
  } catch (error) {
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent purchase conflict detected. Please retry.' });
    }
    logger.error({ message: 'CREATE PURCHASE ERROR', error: error.message });
    const msg = env.NODE_ENV === 'production' ? 'Failed to create purchase' : (error.message || 'Failed to create purchase');
    res.status(500).json({ message: msg });
  }
};

const getPurchases = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [purchases, total, totalSpentAgg] = await Promise.all([
      Purchase.find().sort({ purchasedAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      Purchase.countDocuments(),
      Purchase.aggregate([{ $group: { _id: null, totalSpent: { $sum: '$totalAmount' } } }]),
    ]);
    res.json({
      data: purchases, page, limit, total, totalPages: Math.ceil(total / limit),
      stats: {
        totalPurchases: total,
        totalSpent: totalSpentAgg[0]?.totalSpent || 0,
      },
    });
  } catch (error) {
    logger.error({ message: 'GET PURCHASES ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch purchases' });
  }
};

const getSinglePurchase = async (req, res) => {
  try {
    const purchase = await Purchase.findById(req.params.id).lean();
    if (!purchase) return res.status(404).json({ message: 'Purchase not found' });
    res.json(purchase);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid purchase ID: ${error.value}` });
    }
    logger.error({ message: 'GET SINGLE PURCHASE ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch purchase' });
  }
};

const deletePurchase = async (req, res) => {
  try {
    const result = await executeWithTransaction(async (session) => {
      const sessionOpt = session ? { session } : {};
      const purchase = await Purchase.findById(req.params.id, null, sessionOpt);
      if (!purchase) {
        throw new TransactionAbortError('Purchase not found', 404);
      }

      // ISS-034: Block deletion if any lot from this purchase has already been
      // partially or fully sold. A sold lot has quantity > remainingQuantity
      // (some units have been consumed by FIFO checkout). Deleting such a
      // purchase would leave dangling cost references in historical sale records.
      const lots = await PurchaseLot.find({ purchase: purchase._id }, null, sessionOpt).lean();
      const soldLots = lots.filter(lot => lot.quantity > lot.remainingQuantity);
      if (soldLots.length > 0) {
        const soldSummary = soldLots.map(l => `${l.quantity - l.remainingQuantity} units sold`).join(', ');
        throw new TransactionAbortError(
          `Cannot delete purchase: ${soldLots.length} lot(s) have already been sold (${soldSummary}). ` +
          'Reverse the related sales first.',
          400
        );
      }

      const warnings = await releaseLotsForPurchase(purchase._id, session);
      await purchase.deleteOne(sessionOpt);
      return { message: 'Purchase deleted and stock adjusted', warnings };
    });

    res.json(result);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid purchase ID: ${error.value}` });
    }
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent purchase deletion conflict. Please retry.' });
    }
    logger.error({ message: 'DELETE PURCHASE ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to delete purchase' });
  }
};

module.exports = { createPurchase, getPurchases, getSinglePurchase, deletePurchase };
