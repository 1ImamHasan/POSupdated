const logger = require('../../../utils/logger');
const env    = require('../../../config/env');
const Return = require('../model/Return');
const Sale   = require('../../sales/model/Sale');
const Product = require('../../products/model/Product');
const { restoreLotsPartial } = require('../../purchases/services/lotService');
const {
  executeWithTransaction,
  isTransactionConflict,
  TransactionAbortError,
} = require('../../../utils/transactionHelper');

const createReturn = async (req, res) => {
  try {
    const saleReturn = await executeWithTransaction(async (session) => {
      const { saleId } = req.params;
      const { returnType, items, reason } = req.body;

      if (!['full', 'partial'].includes(returnType)) {
        throw new TransactionAbortError('returnType must be full or partial', 400);
      }

      const sessionOpt = session ? { session } : {};
      const sale = await Sale.findById(saleId, null, sessionOpt);
      if (!sale) {
        throw new TransactionAbortError('Sale not found', 404);
      }
      if (sale.isReturned) {
        throw new TransactionAbortError('This sale has already been returned', 400);
      }

      const previousReturns = await Return.find({ originalSale: sale._id }, null, sessionOpt).lean();
      const alreadyReturnedQty = {};
      for (const ret of previousReturns) {
        for (const ri of ret.items) {
          const pid = ri.product.toString();
          alreadyReturnedQty[pid] = (alreadyReturnedQty[pid] || 0) + ri.quantity;
        }
      }

      // ISS-027: For full return, process all remaining unreturned quantities of every item.
      // For partial return, validate the requested items.
      const itemsToProcess = [];
      if (returnType === 'full') {
        for (const saleItem of sale.items) {
          const pid = saleItem.product.toString();
          const alreadyReturned = alreadyReturnedQty[pid] || 0;
          const origQty = saleItem.originalQuantity ?? saleItem.quantity;
          const remainingQty = origQty - alreadyReturned;
          if (remainingQty > 0) {
            itemsToProcess.push({
              product: pid,
              quantity: remainingQty,
            });
          }
        }
        if (itemsToProcess.length === 0) {
          throw new TransactionAbortError('All items from this sale have already been returned', 400);
        }
      } else {
        if (!items || !Array.isArray(items) || items.length === 0) {
          throw new TransactionAbortError('Items are required for partial return', 400);
        }

        const requestedProductIds = items.map(i => i.product?.toString());
        const uniqueProductIds = new Set(requestedProductIds);
        if (uniqueProductIds.size !== requestedProductIds.length) {
          throw new TransactionAbortError('Duplicate products in return request', 400);
        }
        itemsToProcess.push(...items);
      }

      const saleSubtotal = Number(sale.subtotalAmount) || 0;
      const saleDiscount = Number(sale.discountAmount) || 0;
      const discountRatio = saleSubtotal > 0 ? (saleDiscount / saleSubtotal) : 0;

      const returnItems = [];
      let returnAmount  = 0;
      let totalReturnedSubtotal = 0;
      let totalReturnedDiscount = 0;

      for (const item of itemsToProcess) {
        if (!item.product) {
          throw new TransactionAbortError('Product ID is required', 400);
        }
        if (!item.quantity || Number(item.quantity) < 1) {
          throw new TransactionAbortError('Return quantity must be at least 1', 400);
        }

        const saleItem = sale.items.find(i => i.product.toString() === item.product);
        if (!saleItem) {
          throw new TransactionAbortError('Product not found in original sale: ' + item.product, 400);
        }

        const returnQty       = Number(item.quantity);
        const alreadyReturned = alreadyReturnedQty[item.product] || 0;
        const origQty         = saleItem.originalQuantity ?? saleItem.quantity;
        const remainingQty    = origQty - alreadyReturned;

        if (returnQty > remainingQty) {
          throw new TransactionAbortError(
            `Return quantity exceeds remaining quantity for ${saleItem.productName}. Already returned: ${alreadyReturned}, Remaining: ${remainingQty}`,
            400
          );
        }

        const product = await Product.findById(item.product, null, sessionOpt);
        if (product) {
          product.stock = Number(product.stock || 0) + returnQty;
          await product.save(sessionOpt);
        }
        if (saleItem.lotBreakdown && saleItem.lotBreakdown.length) {
          await restoreLotsPartial(saleItem.lotBreakdown, returnQty, session);
        }

        // ISS-025: Calculate undiscounted line subtotal and proportional discount share
        const itemSubtotal = Math.round(returnQty * saleItem.unitPrice * 100) / 100;
        const itemDiscount = Math.round(itemSubtotal * discountRatio * 100) / 100;
        const lineTotal    = Math.max(0, Math.round((itemSubtotal - itemDiscount) * 100) / 100);

        totalReturnedSubtotal = Math.round((totalReturnedSubtotal + itemSubtotal) * 100) / 100;
        totalReturnedDiscount = Math.round((totalReturnedDiscount + itemDiscount) * 100) / 100;
        returnAmount = Math.round((returnAmount + lineTotal) * 100) / 100;

        // ISS-031: Track originalQuantity, returnedQuantity, and update line metrics
        saleItem.originalQuantity = saleItem.originalQuantity ?? saleItem.quantity;
        saleItem.returnedQuantity = (saleItem.returnedQuantity || 0) + returnQty;
        saleItem.quantity         = Math.max(0, saleItem.originalQuantity - saleItem.returnedQuantity);
        saleItem.lineTotal        = Math.round(saleItem.quantity * saleItem.unitPrice * 100) / 100;
        saleItem.lineProfit       = Math.round((saleItem.unitPrice - saleItem.purchasePriceAtSale) * saleItem.quantity * 100) / 100;

        returnItems.push({
          product:     saleItem.product,
          productName: saleItem.productName,
          quantity:    returnQty,
          unitPrice:   saleItem.unitPrice,
          lineTotal,
        });
      }

      // ISS-027 & ISS-031: Check if all sale items are now fully returned
      const isFullyReturned = (returnType === 'full') || sale.items.every(si => {
        const pid = si.product.toString();
        const origQty = si.originalQuantity ?? si.quantity;
        const returnedSoFar = (alreadyReturnedQty[pid] || 0) +
          (itemsToProcess.find(it => it.product.toString() === pid)?.quantity || 0);
        return returnedSoFar >= origQty;
      });

      if (isFullyReturned) {
        sale.isReturned     = true;
        sale.paymentStatus  = 'Returned';
        sale.totalAmount    = 0;
        sale.subtotalAmount = 0;
        sale.discountAmount = 0;
        sale.dueAmount      = 0;  // Fully returned sales must not keep remaining due
        sale.paidAmount     = 0;  // Fully refunded
        sale.grossProfit    = 0;  // ISS-031: Fully returned sales have zero gross profit
        sale.totalQuantity  = 0;
        sale.itemCount      = 0;
        for (const si of sale.items) {
          si.originalQuantity = si.originalQuantity ?? si.quantity;
          si.returnedQuantity = si.originalQuantity;
          si.quantity         = 0;
          si.lineTotal        = 0;
          si.lineProfit       = 0;
        }
      } else {
        const prevTotal = Number(sale.totalAmount);
        const prevPaid  = Number(sale.paidAmount);
        const prevDue   = Number(sale.dueAmount);

        const deductFromDue  = Math.min(returnAmount, prevDue);
        const deductFromPaid = Math.round((returnAmount - deductFromDue) * 100) / 100;

        // ISS-025: Maintain consistency so subtotalAmount - discountAmount = totalAmount holds
        sale.subtotalAmount = Math.max(0, Math.round((saleSubtotal - totalReturnedSubtotal) * 100) / 100);
        sale.discountAmount = Math.max(0, Math.round((saleDiscount - totalReturnedDiscount) * 100) / 100);
        sale.totalAmount    = Math.max(0, Math.round((sale.subtotalAmount - sale.discountAmount) * 100) / 100);
        sale.dueAmount      = Math.max(0, Math.round((prevDue - deductFromDue) * 100) / 100);
        sale.paidAmount     = Math.max(0, Math.round((prevPaid - deductFromPaid) * 100) / 100);

        // ISS-031: Update remaining totalQuantity, itemCount, and grossProfit for partial returns
        sale.totalQuantity  = sale.items.reduce((sum, si) => sum + Number(si.quantity || 0), 0);
        sale.itemCount      = sale.items.filter(si => Number(si.quantity || 0) > 0).length;
        sale.grossProfit    = Math.max(0, Math.round(sale.items.reduce((sum, si) => sum + Number(si.lineProfit || 0), 0) * 100) / 100);

        if (sale.dueAmount <= 0) {
          sale.dueAmount     = 0;
          sale.paymentStatus = 'Paid';
        } else {
          sale.paymentStatus = sale.paidAmount > 0 ? 'Partial' : 'Due';
        }
      }

      const [newReturn] = await Return.create([{
        originalSale: sale._id,
        returnType,
        items:        returnItems,
        returnAmount,
        reason:       reason?.trim() || '',
        createdBy:    req.user?._id || null,
      }], sessionOpt);

      sale.returnId = newReturn._id;
      await sale.save(sessionOpt);

      return newReturn;
    });

    res.status(201).json(saleReturn);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid ID: ${error.value}` });
    }
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent return conflict detected. Please retry.' });
    }
    logger.error({ message: 'CREATE RETURN ERROR', error: error.message, stack: error.stack });
    const msg = env.NODE_ENV === 'production' ? 'Failed to process return' : (error.message || 'Failed to process return');
    res.status(500).json({ message: msg });
  }
};

const getReturns = async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const [returns, total, totalReturnedAgg] = await Promise.all([
      Return.find().sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      Return.countDocuments(),
      // Total returned amount must reflect the entire return history, not
      // just the current page — computed independently of pagination.
      Return.aggregate([{ $group: { _id: null, totalReturned: { $sum: '$returnAmount' } } }]),
    ]);
    res.json({
      data: returns, page, limit, total, totalPages: Math.ceil(total / limit),
      stats: {
        totalReturns: total,
        totalReturned: totalReturnedAgg[0]?.totalReturned || 0,
      },
    });
  } catch (error) {
    logger.error({ message: 'GET RETURNS ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch returns' });
  }
};

const getSingleReturn = async (req, res) => {
  try {
    const r = await Return.findById(req.params.id).lean();
    if (!r) return res.status(404).json({ message: 'Return not found' });
    res.json(r);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid return ID: ${error.value}` });
    }
    logger.error({ message: 'GET SINGLE RETURN ERROR', error: error.message });
    res.status(500).json({ message: 'Failed to fetch return' });
  }
};

module.exports = { createReturn, getReturns, getSingleReturn };
