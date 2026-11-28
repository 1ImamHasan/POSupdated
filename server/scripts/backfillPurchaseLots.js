// এক-বারের migration: lot tracking চালু হওয়ার আগে যেসব product-এ stock আছে,
// তাদের জন্য একটা "opening lot" বানায় — যাতে FIFO cost tracking-এর একটা
// শুরুর বিন্দু থাকে। না চালালেও ভাঙবে না — lot ছাড়া stock বিক্রি হলে
// সিস্টেম এমনিতেই Product.purchasePrice দিয়ে fallback করে।
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose    = require('mongoose');
const connectDB   = require('../config/db');
const Product     = require('../features/products/model/Product');
const PurchaseLot = require('../features/purchases/model/PurchaseLot');

async function backfillLots(options = {}) {
  const isDryRun = options.dryRun ?? process.argv.includes('--dry-run');

  await connectDB();
  const host = mongoose.connection.host || 'unknown-host';
  const dbName = mongoose.connection.name || mongoose.connection.db?.databaseName || 'unknown-db';

  console.log('\nBarakahPOS — Backfill Purchase Lots');
  console.log(`Target Database: "${dbName}" on host "${host}"`);
  console.log('NOTICE: Recommended to have a recent database backup before running migration scripts.\n');

  if (isDryRun) {
    console.log('[DRY-RUN MODE] Simulating opening lot creation without modifying database...\n');
  }

  // Use cursor to stream products without loading entire collection into memory
  const cursor = Product.find({ stock: { $gt: 0 } }).cursor();
  let created = 0;

  for await (const p of cursor) {
    const existing = await PurchaseLot.countDocuments({ product: p._id });
    if (existing > 0) continue;

    if (isDryRun) {
      console.log(`  [DRY-RUN] Product ${p._id} (${p.name || 'unnamed'}): stock=${p.stock}, price=${p.purchasePrice || 0}`);
    } else {
      await PurchaseLot.create({
        product:           p._id,
        purchase:          null,
        purchasePrice:     p.purchasePrice || 0,
        quantity:          p.stock,
        remainingQuantity: p.stock,
        purchasedAt:       p.createdAt || new Date(),
      });
    }
    created++;
  }

  if (isDryRun) {
    console.log(`\n[DRY-RUN COMPLETE] Found ${created} product(s) needing opening lots. None created.`);
  } else {
    console.log(`\n[OK] Backfilled ${created} opening lot(s).`);
  }

  await mongoose.connection.close();
}

if (require.main === module) {
  backfillLots().catch(err => {
    console.error('[ERROR] Backfill failed:', err.message);
    process.exit(1);
  });
}

module.exports = { backfillLots };
