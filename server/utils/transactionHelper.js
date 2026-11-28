let mongoose;
try {
  mongoose = require('mongoose');
} catch {
  // In environments or unit tests without mongoose installed, gracefully degrade
  mongoose = null;
}

let logger;
try {
  logger = require('./logger');
} catch {
  logger = {
    warn: (...args) => console.warn(...args),
    error: (...args) => console.error(...args),
    info: (...args) => console.info(...args),
  };
}

/**
 * Checks whether an error represents a MongoDB transient transaction error or write conflict.
 */
function isTransactionConflict(error) {
  if (!error) return false;
  if (error.name === 'WriteConflict') return true;
  if (typeof error.hasErrorLabel === 'function' && error.hasErrorLabel('TransientTransactionError')) return true;
  if (Array.isArray(error.errorLabels) && error.errorLabels.includes('TransientTransactionError')) return true;
  const msg = error.message || '';
  return msg.includes('WriteConflict') || msg.includes('TransientTransactionError');
}

/**
 * Custom operational error to signal business logic validation failure inside a transaction
 * (which causes withTransaction to cleanly abort without retrying).
 */
class TransactionAbortError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'TransactionAbortError';
    this.status = status;
  }
}

/**
 * Executes a callback inside a MongoDB multi-document ACID transaction.
 * Features:
 * 1. Leverages session.withTransaction for automated retries on TransientTransactionErrors (e.g. WriteConflict).
 * 2. Catches standalone MongoDB environments (which do not support replica set transactions)
 *    and gracefully executes workFn without a session, logging an informative advisory.
 *
 * @param {Function} workFn - async function(session) => any
 * @param {Object} [options] - optional transaction options (e.g. readPreference, writeConcern)
 * @returns {Promise<any>}
 */
async function executeWithTransaction(workFn, options = {}) {
  // If mongoose is not available or disconnected, fall back to direct execution
  if (!mongoose || !mongoose.connection || typeof mongoose.startSession !== 'function' || mongoose.connection.readyState !== 1) {
    return await workFn(null);
  }

  let session;
  try {
    session = await mongoose.startSession();
  } catch (sessionErr) {
    logger.warn({
      message: 'Could not start MongoDB session. Running operation non-transactionally.',
      error: sessionErr.message,
    });
    return await workFn(null);
  }

  try {
    let result;
    try {
      await session.withTransaction(async () => {
        result = await workFn(session);
      }, options);
      return result;
    } catch (txError) {
      // Check if MongoDB is standalone without replica set support
      const msg = txError.message || '';
      const isStandalone =
        msg.includes('replica set member or mongos') ||
        msg.includes('Transaction numbers are only allowed');

      if (isStandalone) {
        logger.warn({
          message: 'MongoDB standalone detected (no replica set configured). Executing operation without multi-document transaction.',
          error: msg,
        });
        return await workFn(null);
      }

      throw txError;
    }
  } finally {
    try {
      await session.endSession();
    } catch {
      // Ignore cleanup error
    }
  }
}

module.exports = {
  executeWithTransaction,
  isTransactionConflict,
  TransactionAbortError,
};
