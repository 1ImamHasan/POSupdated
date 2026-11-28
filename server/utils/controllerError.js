const logger = require('./logger');

/**
 * Logs an error with consistent structure.
 * @param {string} action - e.g. 'CREATE_SALE', 'GET_SUPPLIERS'
 * @param {Error} error
 * @param {object} extra - additional context fields to log (e.g. userId)
 */
function logControllerError(action, error, extra = {}) {
  logger.error({
    message: `${action} ERROR`,
    error: error.message,
    stack: error.stack,
    ...extra,
  });
}

/** Standard "X not found" response body, 404 */
function notFoundMessage(entity) {
  return { message: `${entity} not found` };
}

/** Standard "Failed to X" response body, 500 */
function failedToMessage(action) {
  return { message: `Failed to ${action}` };
}

module.exports = { logControllerError, notFoundMessage, failedToMessage };
