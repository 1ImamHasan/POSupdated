const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

let mongoose;
try {
  mongoose = require('mongoose');
} catch {
  // Graceful fallback for environments where node_modules has not yet been installed
}

const BACKUP_DIR = process.env.BACKUP_DIR || path.resolve(__dirname, '../../backups');
const MAX_BACKUPS = 7; // keep 7 latest archives

async function runBackup() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('[ERROR] MONGODB_URI is not set. Please check your .env file.');
    process.exit(1);
  }

  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFilename = `backup-${timestamp}.gz`;
  const backupFilePath = path.join(BACKUP_DIR, backupFilename);

  console.log('\n=== BarakahPOS — Database Backup ===\n');
  console.log(`Backup Directory: ${BACKUP_DIR}`);
  console.log(`Target Archive:   ${backupFilename}`);

  let usedMongodump = false;
  try {
    // Check if native mongodump CLI tool is installed on the system
    execSync('mongodump --version', { stdio: 'pipe' });
    console.log('[INFO] Running mongodump archive compression...');
    execSync(`mongodump --uri="${uri}" --archive="${backupFilePath}" --gzip`, { stdio: 'inherit' });
    usedMongodump = true;
  } catch {
    console.log('[NOTICE] mongodump command not available in PATH. Running Mongoose JSON backup fallback...');
    if (!mongoose) {
      console.error('[ERROR] Mongoose is not available. Please run npm install.');
      process.exit(1);
    }
    await mongoose.connect(uri);
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const dumpData = {
      timestamp: new Date().toISOString(),
      database: db.databaseName,
      collections: {},
    };

    for (const coll of collections) {
      const docs = await db.collection(coll.name).find({}).toArray();
      dumpData.collections[coll.name] = docs;
      console.log(`  Exported ${docs.length} document(s) from collection "${coll.name}"`);
    }

    const jsonPath = path.join(BACKUP_DIR, `backup-${timestamp}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(dumpData, null, 2), 'utf8');
    console.log(`[OK] JSON backup saved to: ${jsonPath}`);
    await mongoose.disconnect();
  }

  // Retention cleanup: retain MAX_BACKUPS latest
  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('backup-') && (f.endsWith('.gz') || f.endsWith('.json')))
      .map(f => ({ name: f, time: fs.statSync(path.join(BACKUP_DIR, f)).mtimeMs }))
      .sort((a, b) => b.time - a.time);

    if (files.length > MAX_BACKUPS) {
      const toDelete = files.slice(MAX_BACKUPS);
      for (const f of toDelete) {
        fs.unlinkSync(path.join(BACKUP_DIR, f.name));
        console.log(`[CLEANUP] Removed old backup archive: ${f.name}`);
      }
    }
  } catch (cleanErr) {
    console.warn('[WARN] Backup rotation cleanup error:', cleanErr.message);
  }

  console.log('\n=== Backup Complete! ===\n');
  console.log('To restore this backup:');
  console.log(`  mongorestore --uri="<MONGODB_URI>" --archive="${backupFilePath}" --gzip --drop\n`);
}

if (require.main === module) {
  runBackup().catch(err => {
    console.error('[ERROR] Backup failed:', err.message);
    process.exit(1);
  });
}

module.exports = { runBackup, BACKUP_DIR, MAX_BACKUPS };
