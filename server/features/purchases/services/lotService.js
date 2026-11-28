const PurchaseLot = require('../model/PurchaseLot');
const Product      = require('../../products/model/Product');

// একটা purchase item-এর জন্য নতুন lot তৈরি করে, আর সব unsold lot মিলিয়ে
// Product-এর weighted-average purchasePrice রিক্যালকুলেট করে।
async function createLotAndUpdateProduct(product, qty, price, purchaseId, purchasedAt, session) {
  // ISS-048: Normalize price to avoid NaN/Infinity from upstream callers;
  // purchasePrice: 0 is valid (gift/promotional stock), but NaN/null is not.
  const safePrice = Number(price);
  if (!Number.isFinite(safePrice) || safePrice < 0) {
    throw new Error(`Invalid purchase price: ${price}`);
  }
  const safeQty = Number(qty);
  if (!Number.isFinite(safeQty) || safeQty < 1) {
    throw new Error(`Invalid purchase quantity: ${qty}`);
  }

  await PurchaseLot.create([{
    product:           product._id,
    purchase:          purchaseId,
    purchasePrice:     safePrice,
    quantity:          safeQty,
    remainingQuantity: safeQty,
    purchasedAt:       purchasedAt || new Date(),
  }], { session });

  // Read-only — only reduced into totalQty/totalCost, never saved.
  const openLots  = await PurchaseLot.find({ product: product._id, remainingQuantity: { $gt: 0 } }).session(session).lean();
  const totalQty  = openLots.reduce((sum, l) => sum + l.remainingQuantity, 0);
  const totalCost = openLots.reduce((sum, l) => sum + (l.remainingQuantity * l.purchasePrice), 0);

  product.stock = Number(product.stock || 0) + safeQty;
  // ISS-048: Guard against division by zero (defensive — totalQty should always
  // be > 0 here because we just inserted a lot above, but guard anyway).
  product.purchasePrice = totalQty > 0
    ? Math.round((totalCost / totalQty) * 100) / 100
    : safePrice;
  await product.save({ session });
}

// FIFO: সবচেয়ে পুরনো lot থেকে আগে কাটে (atomic, $gte guard দিয়ে race-safe)।
// lot না থাকলে (legacy stock) Product.purchasePrice দিয়ে fallback করে।
async function consumeLotsFIFO(productId, neededQty, session) {
  // Read-only — each lot's fields (_id, remainingQuantity, purchasePrice) are only
  // read here; the actual decrement happens via a separate findOneAndUpdate below,
  // not lot.save(), so a lean (plain object) result is safe.
  const lots = await PurchaseLot
    .find({ product: productId, remainingQuantity: { $gt: 0 } })
    .sort({ purchasedAt: 1, _id: 1 })
    .session(session)
    .lean();

  let remaining = neededQty;
  const breakdown = [];
  let totalCost = 0;

  for (const lot of lots) {
    if (remaining <= 0) break;
    const take = Math.min(lot.remainingQuantity, remaining);
    const updated = await PurchaseLot.findOneAndUpdate(
      { _id: lot._id, remainingQuantity: { $gte: take } },
      { $inc: { remainingQuantity: -take } },
      { session, new: true }
    );
    if (!updated) continue; // race lost এই lot-এ, পরেরটায় যাও
    breakdown.push({ lot: updated._id, quantity: take, purchasePrice: lot.purchasePrice });
    totalCost += take * lot.purchasePrice;
    remaining -= take;
  }

  if (remaining > 0) {
    const product = await Product.findById(productId).session(session);
    const fallbackPrice = Number(product?.purchasePrice || 0);
    breakdown.push({ lot: null, quantity: remaining, purchasePrice: fallbackPrice });
    totalCost += remaining * fallbackPrice;
  }

  const avgCost = neededQty > 0 ? Math.round((totalCost / neededQty) * 100) / 100 : 0;
  return { breakdown, avgCost };
}

// Product.stock ও PurchaseLot.remainingQuantity সবসময় sync থাকা উচিত।
// consume/deduct এর ঠিক পরে কল করে নিশ্চিত হও যে দুটো আলাদা সংখ্যা ড্রিফট করেনি —
// করলে transaction abort হবে, silent data corruption হবে না।
// ISS-064: Batch consistency check for multiple products in parallel
async function assertStockLotConsistencyBatch(productIds, session) {
  if (!productIds || !productIds.length) return;
  const uniqueIds = [...new Set(productIds.map(id => (id ? id.toString() : null)).filter(Boolean))];
  if (!uniqueIds.length) return;

  const sessionOpt = session ? { session } : {};
  const [products, lots] = await Promise.all([
    Product.find({ _id: { $in: uniqueIds } }, null, sessionOpt).lean(),
    PurchaseLot.find({ product: { $in: uniqueIds }, remainingQuantity: { $gt: 0 } }, null, sessionOpt).lean(),
  ]);

  const lotSumsByProduct = new Map();
  for (const lot of lots) {
    const pId = lot.product.toString();
    lotSumsByProduct.set(pId, (lotSumsByProduct.get(pId) || 0) + lot.remainingQuantity);
  }

  for (const product of products) {
    const pId = product._id.toString();
    const lotTotal = lotSumsByProduct.get(pId) || 0;
    // legacy fallback lot ছাড়া stock থাকতে পারে (kono lot record ছাড়াই ম্যানুয়ালি যোগ করা স্টক),
    // তাই lotTotal <= product.stock হওয়াই যথেষ্ট শর্ত — lotTotal কখনোই stock ছাড়িয়ে যাবে না।
    if (lotTotal > Number(product.stock || 0)) {
      throw new Error(
        'Stock inconsistency detected for product ' + (product.name || pId) +
        ': lots sum to ' + lotTotal + ' but Product.stock is ' + product.stock
      );
    }
  }
}

async function assertStockLotConsistency(productId, session) {
  if (!productId) return;
  return assertStockLotConsistencyBatch([productId], session);
}

// sale/edit বাতিল হলে পুরো breakdown যেই lot থেকে এসেছিল সেখানে ফেরত দেয়।
async function restoreLots(breakdown, session) {
  for (const entry of breakdown) {
    if (!entry.lot) continue; // legacy fallback অংশ — ফেরত দেওয়ার lot নেই
    await PurchaseLot.findOneAndUpdate(
      { _id: entry.lot },
      { $inc: { remainingQuantity: entry.quantity } },
      { session }
    );
  }
}

// partial return-এ শুধু returnQty পরিমাণ ফেরত দেয়, সবচেয়ে সম্প্রতি consume হওয়া
// lot আগে (LIFO of the consumption order) — reasonable convention।
async function restoreLotsPartial(breakdown, returnQty, session) {
  let remaining = returnQty;
  for (let i = breakdown.length - 1; i >= 0 && remaining > 0; i--) {
    const entry = breakdown[i];
    const take  = Math.min(entry.quantity, remaining);
    if (entry.lot) {
      await PurchaseLot.findOneAndUpdate(
        { _id: entry.lot },
        { $inc: { remainingQuantity: take } },
        { session }
      );
    }
    remaining -= take;
  }
}

// purchase delete হলে: প্রতিটা lot-এর unsold অংশ Product.stock থেকে বাদ দেয়,
// sold অংশ থাকলে warning দেয় (সেটা reverse করা যায় না), lot রেকর্ড মুছে দেয়।
async function releaseLotsForPurchase(purchaseId, session) {
  const lots = await PurchaseLot.find({ purchase: purchaseId }).session(session);
  const warnings = [];

  for (const lot of lots) {
    const product = await Product.findById(lot.product).session(session);
    const soldQty = lot.quantity - lot.remainingQuantity;

    if (product) {
      product.stock = Math.max(0, Number(product.stock || 0) - lot.remainingQuantity);
      await product.save({ session });
      if (soldQty > 0) {
        warnings.push(`${product.name}: ${soldQty} unit(s) from this purchase were already sold and cannot be reversed`);
      }
    }
    await lot.deleteOne({ session });
  }

  return warnings;
}

module.exports = {
  createLotAndUpdateProduct,
  consumeLotsFIFO,
  restoreLots,
  restoreLotsPartial,
  releaseLotsForPurchase,
  assertStockLotConsistency,
  assertStockLotConsistencyBatch,
};
