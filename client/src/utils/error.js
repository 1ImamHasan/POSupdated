/**
 * Extract a meaningful error message from any error object.
 * Priority: server validation errors > server message > http status > js error > fallback
 */
export function getErrorMessage(err) {
  // Server validation errors array (express-validator)
  if (err?.response?.data?.errors?.length) {
    return err.response.data.errors.map(e => e.message).join(', ');
  }
  // Server message
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  // HTTP status text
  if (err?.response?.status) {
    return `Request failed with status ${err.response.status}`;
  }
  // Network error
  if (err?.message === 'Network Error') {
    return 'Network error. Check your internet connection.';
  }
  // JS error message
  if (err?.message) {
    return err.message;
  }
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Log error details for developers (only in dev mode)
 */
export function logError(context, err) {
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, err?.response?.data || err?.message || err);
  }
}
