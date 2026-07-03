// ─────────────────────────────────────────────────────────────
// AI Shield — Global Error Handler
// Catches all errors, formats consistent responses, logs them
// ─────────────────────────────────────────────────────────────
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
import env from '../config/env.js';

/**
 * 404 handler — must be placed AFTER all routes
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found`,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Global error handler — must be placed LAST in middleware chain
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // ── Determine status and message ──
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || null;

  // ── Handle specific error types ──

  // Zod validation errors
  if (err.name === 'ZodError') {
    statusCode = 422;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message,
    }));
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Invalid authentication token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Authentication token has expired';
  }

  // Prisma errors
  if (err.code === 'P2002') {
    statusCode = 409;
    code = 'DUPLICATE_ENTRY';
    message = 'A record with this data already exists';
    details = { fields: err.meta?.target };
  }

  if (err.code === 'P2025') {
    statusCode = 404;
    code = 'NOT_FOUND';
    message = 'Record not found';
  }

  // Multer file errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 413;
    code = 'FILE_TOO_LARGE';
    message = 'File size exceeds the maximum allowed limit';
  }

  // ── Log the error ──
  const isOperational = err instanceof AppError && err.isOperational;

  if (statusCode >= 500) {
    logger.error({
      err,
      statusCode,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userId: req.user?.id,
      isOperational,
    }, `💥 ${message}`);
  } else {
    logger.warn({
      statusCode,
      code,
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
    }, message);
  }

  // ── Build response ──
  const response = {
    success: false,
    code,
    message,
    timestamp: new Date().toISOString(),
  };

  if (details) {
    response.details = details;
  }

  // Show stack trace in development only
  if (!env.IS_PRODUCTION && err.stack) {
    response.stack = err.stack.split('\n').slice(0, 5);
  }

  // ── Rate limit specific header ──
  if (statusCode === 429 && err.retryAfter) {
    res.set('Retry-After', err.retryAfter);
  }

  res.status(statusCode).json(response);
}
