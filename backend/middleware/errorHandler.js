/**
 * middleware/errorHandler.js
 * Global Express error handler. Must be registered LAST in server.js.
 * Ensures all errors return a consistent JSON shape.
 */

const logger = require('../utils/logger');

/**
 * Catch-all Express error handler.
 * @param {Error} err - The thrown error
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {Function} next - Required 4-param signature for Express to treat as error handler
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  logger.error('Unhandled error', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  const statusCode = err.status || err.statusCode || 500;

  res.status(statusCode).json({
    error: true,
    message:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again.'
        : err.message,
    code: err.code || 'INTERNAL_ERROR',
  });
}

/**
 * 404 handler — call before errorHandler but after all routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: true,
    message: `Route not found: ${req.method} ${req.path}`,
    code: 'NOT_FOUND',
  });
}

module.exports = { errorHandler, notFoundHandler };
