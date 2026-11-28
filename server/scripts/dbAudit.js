const mongoose = require('mongoose');
const path     = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function dbAudit() {
  if (!process.env.MONGODB_URI) {
    console.error('[ERROR] MONGODB_URI is not set. Please check your .env file.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const host = mongoose.connection.host || 'unknown-host';
  const dbName = mongoose.connection.name || db?.databaseName || 'unknown-db';

  console.log('\n=== BarakahPOS — Database Audit ===\n');
  console.log(`Target Database: "${dbName}" on host "${host}"\n`);

  // ১. সব কালেকশন আর তাদের document count
  const collections = await db.listCollections().toArray();
  console.log('--- Collections & Counts ---');
  for (const c of collections.sort((a, b) => a.name.localeCompare(b.name))) {
    const count = await db.collection(c.name).countDocuments();
    console.log(`  ${c.name.padEnd(20)} : ${count}`);
  }

  // ২. User কালেকশনে leftover 'role' field আছে কিনা
  console.log('\n--- Checking for leftover "role" field on users ---');
  const usersWithRole = await db.collection('users').countDocuments({ role: { $exists: true } });
  if (usersWithRole > 0) {
    console.log(`  [INFO] ${usersWithRole} user document(s) have a "role" field.`);
    const sample = await db.collection('users').findOne({ role: { $exists: true } });
    console.log('  Sample:', JSON.stringify({ email: sample.email, role: sample.role }));
  } else {
    console.log('  [NOTICE] No "role" field found on users.');
  }

  // ৩. অন্য যেকোনো কালেকশনে 'role' field আছে কিনা (broad sweep)
  console.log('\n--- Checking all collections for stray "role" field ---');
  for (const c of collections) {
    const count = await db.collection(c.name).countDocuments({ role: { $exists: true } });
    if (count > 0) console.log(`  [INFO] ${c.name}: ${count} document(s) with "role" field`);
  }

  // ৪. পুরনো role-system এর leftover কালেকশন (যেগুলো মুছে ফেলা হয়েছিল)
  console.log('\n--- Checking for old role-system collections ---');
  const oldCollections = ['rolechangelogs', 'roles'];
  const existingNames = collections.map(c => c.name);
  for (const name of oldCollections) {
    if (existingNames.includes(name)) {
      const count = await db.collection(name).countDocuments();
      console.log(`  [WARNING] Old collection "${name}" still exists with ${count} document(s)`);
    }
  }
  if (!oldCollections.some(n => existingNames.includes(n))) {
    console.log('  [OK] No old role-system collections found.');
  }

  // ৫. Orphaned PurchaseLot — product মুছে গেছে কিন্তু lot রয়ে গেছে ($lookup aggregation)
  console.log('\n--- Checking for orphaned PurchaseLots (product deleted) ---');
  if (existingNames.includes('purchaselots')) {
    const totalLots = await db.collection('purchaselots').countDocuments();
    const orphanedLotsResult = await db.collection('purchaselots').aggregate([
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'matchedProduct',
        },
      },
      {
        $match: {
          'matchedProduct.0': { $exists: false },
        },
      },
      {
        $count: 'count',
      },
    ]).toArray();
    const orphaned = orphanedLotsResult[0]?.count || 0;
    if (orphaned > 0) {
      console.log(`  [WARNING] ${orphaned} orphaned lot(s) pointing to deleted products.`);
    } else {
      console.log(`  [OK] No orphaned lots (checked ${totalLots} total).`);
    }
  } else {
    console.log('  [SKIP] purchaselots collection does not exist yet.');
  }

  // ৬. Orphaned Sale.createdBy — user মুছে গেছে কিন্তু sale রয়ে গেছে ($lookup aggregation)
  console.log('\n--- Checking for Sales with missing createdBy user ---');
  if (existingNames.includes('sales')) {
    const totalSales = await db.collection('sales').countDocuments();
    const orphanedSalesResult = await db.collection('sales').aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'createdBy',
          foreignField: '_id',
          as: 'matchedUser',
        },
      },
      {
        $match: {
          $or: [
            { createdBy: { $exists: false } },
            { createdBy: null },
            { 'matchedUser.0': { $exists: false } },
          ],
        },
      },
      {
        $count: 'count',
      },
    ]).toArray();
    const orphanedSales = orphanedSalesResult[0]?.count || 0;
    if (orphanedSales > 0) {
      console.log(`  [WARNING] ${orphanedSales} sale(s) with missing/invalid createdBy.`);
    } else {
      console.log(`  [OK] All ${totalSales} sale(s) have a valid createdBy.`);
    }
  } else {
    console.log('  [SKIP] sales collection does not exist yet.');
  }

  console.log('\n=== Audit Complete ===\n');
  await mongoose.disconnect();
}

if (require.main === module) {
  dbAudit().catch(err => {
    console.error('[ERROR] Audit failed:', err.message);
    process.exit(1);
  });
}

module.exports = { dbAudit };
