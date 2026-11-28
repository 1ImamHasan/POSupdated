const Product     = require('../../products/model/Product');
const Customer    = require('../../customers/model/Customer');
const PurchaseLot = require('../../purchases/model/PurchaseLot');
const Counter     = require('../model/Counter');
const Setting     = require('../../settings/model/Setting');
const {
  consumeLotsFIFO,
  restoreLots,
  assertStockLotConsistency,
  assertStockLotConsistencyBatch,
} = require('../../purchases/services/lotService');
const { calcDiscount } = require('../../../utils/discountValidation');

// আজকের তারিখ Asia/Dhaka timezone অনুযায়ী ddmmyy ফরম্যাটে — server যেই timezone-এ
// চলুক না কেন, invoice-এর তারিখ সবসময় বাংলাদেশ সময় অনুযায়ী নির্ভরযোগ্যভাবে বের হবে।
function getInvoiceDateKey() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    day:   '2-digit',
    month: '2-digit',
    year:  '2-digit',
  }).formatToParts(new Date());
  const day   = parts.find(p => p.type === 'day').value;
  const month = parts.find(p => p.type === 'month').value;
  const year  = parts.find(p => p.type === 'year').value;
  return `${day}${month}${year}`;
}

// ISS-040: Reads configured invoicePrefix from Setting (defaulting to 'INV')
async function generateInvoiceNumber(session) {
  const dateKey = getInvoiceDateKey();
  const seq     = await Counter.nextSeq(`invoice-${dateKey}`, session);
  const serial  = String(seq).padStart(3, '0');
  let prefix    = 'INV';
  try {
    const q = Setting.findOne();
    if (session) q.session(session);
    const setting = await q.lean();
    if (setting && setting.invoicePrefix && typeof setting.invoicePrefix === 'string') {
      prefix = setting.invoicePrefix.trim();
    }
  } catch {
    // fallback to 'INV'
  }
  return `${prefix}-${dateKey}-${serial}`;
}

function getPaymentStatus(totalAmount, paidAmount) {
  const total = Number(totalAmount || 0);
  const paid  = Number(paidAmount  || 0);
  const due   = total - paid;
  if (due <= 0) return 'Paid';
  if (paid > 0) return 'Partial';
  return 'Due';
}

// Validates items/paidAmount/paymentMethod shape and computes discountAmount + totalAmount.
// Shared by createSale and updateSale to avoid duplicated validation logic.
// Returns { error } on failure, or { numericPaidAmount, discountAmount, totalAmount } on success.
function validateSaleInput({ items, paidAmount, paymentMethod, subtotalAmount, discountType, discountValue }) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return { error: 'Items are required' };
  }
  if (paidAmount === undefined || !paymentMethod) {
    return { error: 'Paid amount and payment method are required' };
  }

  const numericPaidAmount = Number(paidAmount);
  if (Number.isNaN(numericPaidAmount) || numericPaidAmount < 0) {
    return { error: 'Paid amount cannot be negative' };
  }

  let discountAmount = 0;
  try {
    discountAmount = calcDiscount(subtotalAmount, discountType, discountValue);
  } catch (err) {
    return { error: err.message };
  }

  const totalAmount = Math.round((subtotalAmount - discountAmount) * 100) / 100;

  if (numericPaidAmount > totalAmount) {
    return { error: 'Paid amount cannot be greater than total amount' };
  }

  return { numericPaidAmount, discountAmount, totalAmount };
}

function normalizeItems(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => ({
    product:  item.product || item.productId || null,
    quantity: Number(item.quantity || 0),
  }));
}

// ISS-064: Batch query implementation to minimize transaction duration and network latency.
// Replaces per-item sequential database round-trips with 2 batched queries (all products + all open lots),
// calculating FIFO lot consumption purely in-memory before applying bulk updates.
async function buildSaleItems(items, session) {
  const normalizedItems = normalizeItems(items);
  if (!normalizedItems.length) return { error: 'At least one item is required' };

  const productIds = normalizedItems.map(i => (i.product ? i.product.toString() : null));
  if (productIds.some(id => !id)) {
    return { error: 'Product is required in each item' };
  }

  const uniqueIds = new Set(productIds);
  if (uniqueIds.size !== productIds.length) {
    return { error: 'Duplicate products in sale. Combine quantities instead.' };
  }

  for (const item of normalizedItems) {
    const qty = Number(item.quantity);
    if (Number.isNaN(qty) || qty <= 0) {
      return { error: 'Each item quantity must be greater than 0' };
    }
  }

  const sessionOpt = session ? { session } : {};

  // 1. Batch fetch all products in cart
  const products = await Product.find({ _id: { $in: [...uniqueIds] } }, null, sessionOpt);
  const productMap = new Map(products.map(p => [p._id.toString(), p]));

  for (const item of normalizedItems) {
    const pId = item.product.toString();
    const product = productMap.get(pId);
    if (!product) return { error: 'Product not found' };
    if (Number(product.stock || 0) < Number(item.quantity)) {
      return { error: `${product.name} stock not enough (available: ${product.stock})` };
    }
  }

  // 2. Batch fetch all open lots for all products in cart (FIFO sorted)
  const openLots = await PurchaseLot.find(
    { product: { $in: [...uniqueIds] }, remainingQuantity: { $gt: 0 } },
    null,
    sessionOpt
  )
    .sort({ purchasedAt: 1, _id: 1 })
    .lean();

  const lotsByProduct = new Map();
  for (const lot of openLots) {
    const pId = lot.product.toString();
    if (!lotsByProduct.has(pId)) lotsByProduct.set(pId, []);
    lotsByProduct.get(pId).push(lot);
  }

  const finalItems = [];
  let totalAmount  = 0;
  let grossProfit  = 0;

  // 3. Perform in-memory FIFO lot allocation (fast, purely computational)
  for (const item of normalizedItems) {
    const productId  = item.product.toString();
    const numericQty = Number(item.quantity);
    const product    = productMap.get(productId);

    const availableLots = lotsByProduct.get(productId) || [];
    let remaining = numericQty;
    const breakdown = [];
    let totalCost = 0;

    for (const lot of availableLots) {
      if (remaining <= 0) break;
      if (lot.remainingQuantity <= 0) continue;
      const take = Math.min(lot.remainingQuantity, remaining);
      breakdown.push({ lot: lot._id, quantity: take, purchasePrice: lot.purchasePrice });
      lot.remainingQuantity -= take;
      totalCost += take * lot.purchasePrice;
      remaining -= take;
    }

    if (remaining > 0) {
      // Legacy fallback for stock without explicit lot records
      const fallbackPrice = Number(product.purchasePrice || 0);
      breakdown.push({ lot: null, quantity: remaining, purchasePrice: fallbackPrice });
      totalCost += remaining * fallbackPrice;
    }

    const avgCost             = numericQty > 0 ? Math.round((totalCost / numericQty) * 100) / 100 : 0;
    const unitPrice           = Number(product.salePrice || 0);
    const purchasePriceAtSale = avgCost;
    const lineTotal           = Math.round(unitPrice * numericQty * 100) / 100;
    const lineProfit          = Math.round((unitPrice - purchasePriceAtSale) * numericQty * 100) / 100;

    finalItems.push({
      product:             product._id,
      productName:         product.name,
      quantity:            numericQty,
      unitPrice,
      purchasePriceAtSale,
      lineTotal,
      lineProfit,
      lotBreakdown:        breakdown,
    });

    totalAmount += lineTotal;
    grossProfit += lineProfit;
  }

  totalAmount = Math.round(totalAmount * 100) / 100;
  grossProfit = Math.round(grossProfit * 100) / 100;

  return { finalItems, totalAmount, grossProfit };
}

// oldItems (sale.items, DB তে সেভ করা) বনাম newItems (request থেকে আসা) তুলনা করে
// কোনগুলো product+quantity অবিকল অপরিবর্তিত তা আলাদা করে — সেগুলোর lot touch করার দরকার নেই।
function diffSaleItems(oldItems, newItems) {
  const normalizedNew = normalizeItems(newItems);
  const usedOldIndexes = new Set();

  const unchanged = [];
  const toRestore  = [];
  const toConsume  = [];

  for (const ni of normalizedNew) {
    const niProductId = ni.product?.toString();
    const matchIndex = (oldItems || []).findIndex((oi, idx) => {
      if (usedOldIndexes.has(idx)) return false;
      const oiProductId = typeof oi.product === 'object' ? oi.product?._id?.toString() : oi.product?.toString();
      return oiProductId === niProductId && Number(oi.quantity) === Number(ni.quantity);
    });

    if (matchIndex !== -1) {
      usedOldIndexes.add(matchIndex);
      unchanged.push(oldItems[matchIndex]);
    } else {
      toConsume.push(ni);
    }
  }

  (oldItems || []).forEach((oi, idx) => {
    if (!usedOldIndexes.has(idx)) toRestore.push(oi);
  });

  return { unchanged, toRestore, toConsume };
}

// diff অনুযায়ী শুধু প্রয়োজনীয় lot restore/consume করে, অপরিবর্তিত item এর
// আগের lineTotal/lineProfit/lotBreakdown হুবহু পুনর্ব্যবহার করে।
async function buildSaleItemsFromDiff(oldItems, newItems, session) {
  const { unchanged, toRestore, toConsume } = diffSaleItems(oldItems, newItems);

  if (toRestore.length) {
    await restoreLots(
      toRestore.flatMap(item => (item.lotBreakdown && item.lotBreakdown.length ? item.lotBreakdown : [])),
      session
    );
    // Batch stock restore for toRestore
    const restoreOps = toRestore
      .map(item => {
        const productId = typeof item.product === 'object' ? item.product?._id : item.product;
        return productId
          ? {
              updateOne: {
                filter: { _id: productId },
                update: { $inc: { stock: Number(item.quantity || 0) } },
              },
            }
          : null;
      })
      .filter(Boolean);

    if (restoreOps.length > 0) {
      await Product.bulkWrite(restoreOps, session ? { session } : {});
    }
  }

  const consumedResult = toConsume.length
    ? await buildSaleItems(toConsume, session)
    : { finalItems: [], totalAmount: 0, grossProfit: 0 };

  if (consumedResult.error) return consumedResult;

  if (consumedResult.finalItems.length) {
    await deductStockForItems(consumedResult.finalItems, session);
  }

  const normalizedNew = normalizeItems(newItems);
  const pool = [...unchanged, ...consumedResult.finalItems];
  const finalItems = normalizedNew
    .map(ni => {
      const niProductId = ni.product?.toString();
      const idx = pool.findIndex(item => {
        const itemProductId = typeof item.product === 'object' ? item.product?._id?.toString() : item.product?.toString();
        return itemProductId === niProductId && Number(item.quantity) === Number(ni.quantity);
      });
      if (idx === -1) return null;
      return pool.splice(idx, 1)[0];
    })
    .filter(Boolean);

  const totalAmount = Math.round(
    finalItems.reduce((sum, i) => sum + Number(i.lineTotal || 0), 0) * 100
  ) / 100;
  const grossProfit = Math.round(
    finalItems.reduce((sum, i) => sum + Number(i.lineProfit || 0), 0) * 100
  ) / 100;

  return { finalItems, totalAmount, grossProfit };
}

// ISS-064: Bulk update product stock and purchase lots with concurrency guards,
// followed by batched stock-lot consistency check.
async function deductStockForItems(items, session) {
  if (!items || !items.length) return;
  const sessionOpt = session ? { session } : {};

  // 1. Bulk decrement PurchaseLot documents
  const lotOps = [];
  for (const item of items) {
    for (const b of (item.lotBreakdown || [])) {
      if (b && b.lot) {
        lotOps.push({
          updateOne: {
            filter: { _id: b.lot, remainingQuantity: { $gte: b.quantity } },
            update: { $inc: { remainingQuantity: -b.quantity } },
          },
        });
      }
    }
  }

  if (lotOps.length > 0) {
    const lotRes = await PurchaseLot.bulkWrite(lotOps, sessionOpt);
    if (lotRes.modifiedCount !== lotOps.length && lotRes.matchedCount !== lotOps.length) {
      throw new Error('Concurrent modification detected on purchase lots during checkout');
    }
  }

  // 2. Bulk decrement Product stock
  const productOps = items.map(item => ({
    updateOne: {
      filter: {
        _id: typeof item.product === 'object' ? item.product?._id : item.product,
        stock: { $gte: Number(item.quantity || 0) },
      },
      update: { $inc: { stock: -Number(item.quantity || 0) } },
    },
  }));

  if (productOps.length > 0) {
    const prodRes = await Product.bulkWrite(productOps, sessionOpt);
    if (prodRes.modifiedCount !== productOps.length && prodRes.matchedCount !== productOps.length) {
      throw new Error('Product not found or stock not enough during deduction');
    }
  }

  // 3. Batch verify stock-lot consistency across all modified products
  const productIds = items.map(i => (typeof i.product === 'object' ? i.product?._id : i.product).toString());
  await assertStockLotConsistencyBatch(productIds, session);
}

async function restoreStockForItems(items, session) {
  if (!items || !items.length) return;
  const sessionOpt = session ? { session } : {};

  const productOps = [];
  const lotOps = [];

  for (const item of items) {
    const productId = typeof item.product === 'object' ? item.product?._id : item.product;
    if (productId) {
      productOps.push({
        updateOne: {
          filter: { _id: productId },
          update: { $inc: { stock: Number(item.quantity || 0) } },
        },
      });
    }
    for (const b of (item.lotBreakdown || [])) {
      if (b && b.lot) {
        lotOps.push({
          updateOne: {
            filter: { _id: b.lot },
            update: { $inc: { remainingQuantity: Number(b.quantity || 0) } },
          },
        });
      }
    }
  }

  if (productOps.length > 0) {
    await Product.bulkWrite(productOps, sessionOpt);
  }
  if (lotOps.length > 0) {
    await PurchaseLot.bulkWrite(lotOps, sessionOpt);
  }
}

async function resolveCustomer(customerRef, customerName, session) {
  let finalCustomer     = null;
  let finalCustomerId   = 'WALK-IN';
  let finalCustomerName = customerName?.trim() || '';
  let finalCustomerPhone = '';

  if (customerRef) {
    const sessionOpt = session ? { session } : {};
    const customer = await Customer.findById(customerRef, null, sessionOpt);
    if (!customer) return { error: 'Customer not found' };
    finalCustomer      = customer._id;
    finalCustomerId    = customer.customerId;
    finalCustomerName  = customer.name;
    finalCustomerPhone = customer.phone;
  } else {
    if (!finalCustomerName) finalCustomerName = 'Walk-in Customer';
  }

  return { finalCustomer, finalCustomerId, finalCustomerName, finalCustomerPhone };
}

module.exports = {
  getPaymentStatus,
  validateSaleInput,
  normalizeItems,
  buildSaleItems,
  buildSaleItemsFromDiff,
  deductStockForItems,
  restoreStockForItems,
  resolveCustomer,
  generateInvoiceNumber,
};
