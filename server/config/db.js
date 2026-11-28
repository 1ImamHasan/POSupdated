// ISS-015: Opt-in DNS override instead of unconditional hardcoded Google DNS
if (process.env.USE_GOOGLE_DNS === 'true') {
  const dns = require('dns');
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}

const mongoose = require('mongoose');
const logger   = require('../utils/logger');
const env      = require('./env');

const MAX_RETRIES = 5;
const RETRY_DELAY = 5000;

// ISS-006: Register event listeners exactly once to prevent listener accumulation on reconnect
let isListenersRegistered = false;

function registerConnectionEvents() {
  if (isListenersRegistered) return;
  isListenersRegistered = true;

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected. Automatic reconnection will be handled by Mongoose driver.');
  });

  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected successfully.');
  });

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error: ' + err.message);
  });
}

async function connectDB(retries = MAX_RETRIES) {
  const uri = env.NODE_ENV === 'test'
    ? env.MONGODB_TEST_URI
    : env.MONGODB_URI;

  if (!uri) {
    logger.error('MongoDB URI not set. Check .env file.');
    process.exit(1);
  }

  // Register connection listeners once before initial connection attempt
  registerConnectionEvents();

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      maxPoolSize: 10,
      retryWrites: true,
    });
    logger.info('MongoDB connected: ' + conn.connection.host);
    return conn;
  } catch (err) {
    logger.error(`MongoDB connection failed (${retries} retries left): ${err.message}`);
    if (retries <= 0) {
      logger.error('Max retries reached. Exiting.');
      process.exit(1);
    }
    await new Promise(r => setTimeout(r, RETRY_DELAY));
    return connectDB(retries - 1);
  }
}

module.exports = connectDB;
