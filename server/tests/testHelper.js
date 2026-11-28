// ISS-015: Opt-in DNS override instead of unconditional hardcoded Google DNS
if (process.env.USE_GOOGLE_DNS === 'true') {
  const dns = require('dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const TEST_URI = process.env.MONGODB_TEST_URI;

function getDatabaseName(uri) {
  if (!uri || typeof uri !== 'string') return '';
  try {
    const parsed = new URL(uri);
    return parsed.pathname.replace(/^\//, '').split('?')[0];
  } catch {
    const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^\/]+\/([^?]+)/i);
    return match ? match[1] : '';
  }
}

function assertTestDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_TEST_URI not set in .env');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run tests: NODE_ENV is set to production');
  }

  const prodUri = process.env.MONGODB_URI;
  if (prodUri && uri.trim() === prodUri.trim()) {
    throw new Error('Refusing to run tests: MONGODB_TEST_URI must not be identical to production MONGODB_URI');
  }

  const dbName = getDatabaseName(uri);
  if (!dbName || !/test/i.test(dbName)) {
    throw new Error(`Refusing to run tests: MONGODB_TEST_URI database name "${dbName}" must contain "test"`);
  }
}

// ISS-002: Fail fast if TEST_URI is set but invalid
if (TEST_URI) {
  assertTestDatabase(TEST_URI);
}

async function connectTestDB() {
  const uri = process.env.MONGODB_TEST_URI || TEST_URI;
  assertTestDatabase(uri);
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
}

async function clearCollections() {
  // ISS-002: Safety check on actual connected database before clearing collections
  const connectedDb = mongoose.connection.name || (mongoose.connection.db && mongoose.connection.db.databaseName);
  if (!connectedDb || !/test/i.test(connectedDb)) {
    throw new Error(`Refusing to clear collections: connected database "${connectedDb}" is not a verified test database`);
  }
  const cols = mongoose.connection.collections;
  await Promise.all(Object.values(cols).map(c => c.deleteMany({})));
}

async function disconnectTestDB() {
  await clearCollections();
  await mongoose.disconnect();
}

module.exports = { connectTestDB, clearCollections, disconnectTestDB, getDatabaseName, assertTestDatabase };
