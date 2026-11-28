const logger = require('../../../utils/logger');
const env    = require('../../../config/env');
const Sale   = require('../model/Sale');
const Return = require('../../returns/model/Return');
const {
  executeWithTransaction,
  isTransactionConflict,
  TransactionAbortError,
} = require('../../../utils/transactionHelper');
const {
  getPaymentStatus,
  validateSaleInput,
  buildSaleItems,
  buildSaleItemsFromDiff,
  deductStockForItems,
  restoreStockForItems,
  resolveCustomer,
  generateInvoiceNumber,
} = require('./saleHelpers');

const createSale = async (req, res) => {
  try {
    const sale = await executeWithTransaction(async (session) => {
      const {
        items, customerRef, customerName,
        paidAmount, paymentMethod,
        discountType = 'none', discountValue = 0,
      } = req.body;

      const builtItems = await buildSaleItems(items, session);
      if (builtItems.error) {
        throw new TransactionAbortError(builtItems.error, 400);
      }

      const { finalItems, totalAmount: subtotalAmount, grossProfit } = builtItems;

      const validated = validateSaleInput({
        items, paidAmount, paymentMethod, subtotalAmount, discountType, discountValue,
      });
      if (validated.error) {
        throw new TransactionAbortError(validated.error, 400);
      }
      const { numericPaidAmount, discountAmount, totalAmount } = validated;

      const customerData = await resolveCustomer(customerRef, customerName, session);
      if (customerData.error) {
        throw new TransactionAbortError(customerData.error, 404);
      }

      const { finalCustomer, finalCustomerId, finalCustomerName, finalCustomerPhone } = customerData;
      await deductStockForItems(finalItems, session);

      const dueAmount = Math.round((totalAmount - numericPaidAmount) * 100) / 100;

      // ISS-043: Walk-in customers must not carry a due balance.
      // A walk-in has no account to track future payments, so any unpaid
      // amount would become permanently unrecoverable.
      if (finalCustomerId === 'WALK-IN' && dueAmount > 0) {
        throw new TransactionAbortError(
          'Walk-in customers cannot have a due balance. Collect full payment or assign the sale to a registered customer.',
          400
        );
      }

      const invoiceNumber = await generateInvoiceNumber(session);
      const [newSale]     = await Sale.create([{
        invoiceNumber,
        items: finalItems,
        customer:      finalCustomer,
        customerId:    finalCustomerId,
        customerName:  finalCustomerName,
        customerPhone: finalCustomerPhone,
        itemCount:     finalItems.length,
        totalQuantity: finalItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        subtotalAmount,
        discountType,
        discountValue:  Number(discountValue) || 0,
        discountAmount,
        totalAmount,
        paidAmount:    numericPaidAmount,
        dueAmount,
        grossProfit,
        paymentMethod,
        paymentStatus: getPaymentStatus(totalAmount, numericPaidAmount),
        payments: numericPaidAmount > 0 ? [{
          amount: numericPaidAmount,
          paymentMethod,
          note: 'Initial payment',
          collectedBy: req.user?._id || null,
          collectedByName: req.user?.name || '',
          collectedAt: new Date(),
        }] : [],
        createdBy:     req.user?._id,
        createdByName: req.user?.name || '',
      }], session ? { session } : {});

      return newSale;
    });

    res.status(201).json(sale);
  } catch (error) {
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    // ISS-030: Handle persistent concurrency conflicts with 409 and retry hint
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent checkout conflict detected. Please retry.' });
    }
    logger.error({ message: 'CREATE SALE ERROR', error: error.message, stack: error.stack });
    const msg = env.NODE_ENV === 'production' ? 'Failed to create sale' : (error.message || 'Failed to create sale');
    res.status(500).json({ message: msg });
  }
};

const updateSale = async (req, res) => {
  try {
    const updatedSale = await executeWithTransaction(async (session) => {
      const sale = await Sale.findById(req.params.id, null, session ? { session } : {});
      if (!sale) {
        throw new TransactionAbortError('Sale not found', 404);
      }
      // ISS-026: Block editing of sales with existing returns (full or partial)
      const returnQuery = Return.exists({ originalSale: sale._id });
      const hasReturn = sale.isReturned || sale.returnId || (await (session ? returnQuery.session(session) : returnQuery));
      if (hasReturn) {
        throw new TransactionAbortError('Cannot edit a sale with existing returns', 400);
      }

      const {
        items, customerRef, customerName,
        paidAmount, paymentMethod,
        discountType = 'none', discountValue = 0,
      } = req.body;

      const builtItems = await buildSaleItemsFromDiff(sale.items || [], items, session);
      if (builtItems.error) {
        throw new TransactionAbortError(builtItems.error, 400);
      }

      const { finalItems, totalAmount: subtotalAmount, grossProfit } = builtItems;

      const validated = validateSaleInput({
        items, paidAmount, paymentMethod, subtotalAmount, discountType, discountValue,
      });
      if (validated.error) {
        throw new TransactionAbortError(validated.error, 400);
      }
      const { numericPaidAmount, discountAmount, totalAmount } = validated;

      const customerData = await resolveCustomer(customerRef, customerName, session);
      if (customerData.error) {
        throw new TransactionAbortError(customerData.error, 404);
      }

      const { finalCustomer, finalCustomerId, finalCustomerName, finalCustomerPhone } = customerData;
      const dueAmount = Math.round((totalAmount - numericPaidAmount) * 100) / 100;

      const updated = await Sale.findByIdAndUpdate(
        sale._id,
        {
          items: finalItems,
          customer:      finalCustomer,
          customerId:    finalCustomerId,
          customerName:  finalCustomerName,
          customerPhone: finalCustomerPhone,
          itemCount:     finalItems.length,
          totalQuantity: finalItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
          subtotalAmount,
          discountType,
          discountValue:  Number(discountValue) || 0,
          discountAmount,
          totalAmount,
          paidAmount:    numericPaidAmount,
          dueAmount,
          grossProfit,
          paymentMethod,
          paymentStatus: getPaymentStatus(totalAmount, numericPaidAmount),
        },
        { new: true, runValidators: true, ...(session && { session }) }
      );

      return updated;
    });

    res.status(200).json(updatedSale);
  } catch (error) {
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent modification conflict detected. Please retry.' });
    }
    logger.error({ message: 'UPDATE SALE ERROR', error: error.message, stack: error.stack });
    const msg = env.NODE_ENV === 'production' ? 'Failed to update sale' : (error.message || 'Failed to update sale');
    res.status(500).json({ message: msg });
  }
};

const collectDuePayment = async (req, res) => {
  try {
    const updatedSale = await executeWithTransaction(async (session) => {
      const { amount, paymentMethod = 'Cash', note = '' } = req.body;
      if (amount === undefined) {
        throw new TransactionAbortError('Collection amount is required', 400);
      }

      const numericAmount = Math.round(Number(amount) * 100) / 100;
      if (Number.isNaN(numericAmount) || numericAmount <= 0) {
        throw new TransactionAbortError('Collection amount must be greater than 0', 400);
      }

      const sale = await Sale.findById(req.params.id, null, session ? { session } : {});
      if (!sale) {
        throw new TransactionAbortError('Sale not found', 404);
      }
      // ISS-028: Block due collection on returned sales
      if (sale.isReturned || sale.paymentStatus === 'Returned') {
        throw new TransactionAbortError('Cannot collect due on a returned sale', 400);
      }
      const currentDue = Number(sale.dueAmount) || 0;
      if (currentDue <= 0) {
        throw new TransactionAbortError('This sale has no due amount', 400);
      }
      if (numericAmount > currentDue) {
        throw new TransactionAbortError(`Collection amount (${numericAmount}) cannot be greater than due amount (${currentDue})`, 400);
      }

      const newPaid = Math.round((Number(sale.paidAmount || 0) + numericAmount) * 100) / 100;
      const newDue  = Math.max(0, Math.round((Number(sale.totalAmount || 0) - newPaid) * 100) / 100);
      const newStatus = newDue <= 0 ? 'Paid' : 'Partial';

      const validMethods = ['Cash', 'Bkash', 'Nagad', 'Card', 'Bank'];
      const validPaymentMethod = validMethods.includes(paymentMethod) ? paymentMethod : 'Cash';

      const paymentRecord = {
        amount: numericAmount,
        paymentMethod: validPaymentMethod,
        note: (note || '').trim(),
        collectedBy: req.user?._id || null,
        collectedByName: req.user?.name || req.user?.email || '',
        collectedAt: new Date(),
      };

      // ISS-029: Atomic conditional update with session lock to prevent lost updates and race conditions
      const updated = await Sale.findOneAndUpdate(
        {
          _id: sale._id,
          dueAmount: currentDue,
          isReturned: { $ne: true },
        },
        {
          $set: {
            paidAmount: newPaid,
            dueAmount: newDue,
            paymentStatus: newStatus,
          },
          $push: {
            payments: paymentRecord,
          },
        },
        { new: true, runValidators: true, ...(session && { session }) }
      );

      if (!updated) {
        throw new TransactionAbortError('Concurrent modification detected. Please refresh and try again.', 409);
      }

      return updated;
    });

    res.status(200).json(updatedSale);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid sale ID: ${error.value}` });
    }
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent due collection conflict. Please retry.' });
    }
    logger.error({ message: 'COLLECT DUE ERROR', error: error.message, stack: error.stack });
    const msg = env.NODE_ENV === 'production' ? 'Failed to collect due payment' : (error.message || 'Failed to collect due payment');
    res.status(500).json({ message: msg });
  }
};

const deleteSale = async (req, res) => {
  try {
    await executeWithTransaction(async (session) => {
      const sale = await Sale.findById(req.params.id, null, session ? { session } : {});
      if (!sale) {
        throw new TransactionAbortError('Sale not found', 404);
      }
      // ISS-026: Block deletion of sales with existing returns (full or partial) to prevent double stock restore
      const returnQuery = Return.exists({ originalSale: sale._id });
      const hasReturn = sale.isReturned || sale.returnId || (await (session ? returnQuery.session(session) : returnQuery));
      if (hasReturn) {
        throw new TransactionAbortError('Cannot delete a sale with existing returns', 400);
      }
      await restoreStockForItems(sale.items || [], session);
      await sale.deleteOne(session ? { session } : {});
    });

    res.status(200).json({ message: 'Sale deleted and stock restored' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: `Invalid sale ID: ${error.value}` });
    }
    if (error.name === 'TransactionAbortError') {
      return res.status(error.status || 400).json({ message: error.message });
    }
    if (isTransactionConflict(error)) {
      res.set('Retry-After', '1');
      return res.status(409).json({ message: 'Concurrent deletion conflict. Please retry.' });
    }
    logger.error({ message: 'DELETE SALE ERROR', error: error.message, stack: error.stack });
    res.status(500).json({ message: 'Failed to delete sale' });
  }
};

module.exports = { createSale, updateSale, collectDuePayment, deleteSale };
