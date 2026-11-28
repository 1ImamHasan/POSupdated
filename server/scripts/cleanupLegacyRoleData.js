const mongoose = require('mongoose');
const path     = require('path');
const readline = require('readline');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

function prompt(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => { rl.close(); resolve(answer); });
  });
}

async function cleanup(options = {}) {
  const isDryRun = options.dryRun ?? process.argv.includes('--dry-run');
  const isForce  = options.force  ?? (process.argv.includes('--force') || process.argv.includes('--yes'));

  if (!process.env.MONGODB_URI) {
    console.error('[ERROR] MONGODB_URI is not set. Please check your .env file.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  const host = mongoose.connection.host || 'unknown-host';
  const dbName = mongoose.connection.name || db?.databaseName || 'unknown-db';

  console.log('\nBarakahPOS — Legacy Role Data Cleanup\n');
  console.log(`Target Database: "${dbName}" on host "${host}"`);
  console.log('NOTICE: Please ensure you have taken a full database backup before running this script.\n');

  const usersWithRole = await db.collection('users').countDocuments({ role: { $exists: true } });
  const hasRoleLogs   = (await db.listCollections({ name: 'rolechangelogs' }).toArray()).length > 0;

  console.log('This will:');
  console.log(`  1. Remove the "role" field from user documents (${usersWithRole} document(s) currently matched)`);
  console.log(`  2. Drop the old "rolechangelogs" collection (${hasRoleLogs ? 'exists' : 'does not exist'})\n`);

  if (isDryRun) {
    console.log('[DRY-RUN] No changes were made to the database.');
    await mongoose.disconnect();
    return;
  }

  if (!isForce) {
    console.log('WARNING: This is a DESTRUCTIVE operation.');
    const confirm = await prompt(`Type "${dbName}" or "cleanup" to confirm: `);
    if (confirm !== 'cleanup' && confirm !== dbName) {
      console.log('[CANCELLED]');
      await mongoose.disconnect();
      process.exit(0);
    }
  }

  const result = await db.collection('users').updateMany(
    { role: { $exists: true } },
    { $unset: { role: '' } }
  );
  console.log(`[OK] Removed "role" field from ${result.modifiedCount} user document(s)`);

  if (hasRoleLogs) {
    await db.collection('rolechangelogs').drop();
    console.log('[OK] Dropped "rolechangelogs" collection');
  } else {
    console.log('[SKIP] "rolechangelogs" collection does not exist');
  }

  console.log('\n[DONE] Cleanup complete!\n');
  await mongoose.disconnect();
}

if (require.main === module) {
  cleanup().catch(err => {
    console.error('[ERROR] Cleanup failed:', err.message);
    process.exit(1);
  });
}

module.exports = { cleanup };
