function handleMongooseError(error) {
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0] || 'field';
    return `${field} already exists`;
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    return messages.join(', ');
  }

  if (error.name === 'CastError') {
    return `Invalid ${error.path}: ${error.value}`;
  }

  return null;
}

module.exports = { handleMongooseError };
