// ─────────────────────────────────────────────────────────────
// AI Shield — Request ID + Request Logger Middleware
// Adds unique request ID for distributed tracing
// ─────────────────────────────────────────────────────────────
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../utils/logger.js';

/**
 * Attach a unique request ID (or use existing from load balancer)
 * and log incoming requests with timing
 */
export function requestId(req, res, next) {
  req.id = req.headers['x-request-id'] || uuidv4();
  res.set('X-Request-Id', req.id);
  next();
}

/**
 * Log request start and completion with timing
 */
export function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;

    const logData = {
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${durationMs.toFixed(2)}ms`,
      ip: req.ip,
      userAgent: req.headers['user-agent']?.slice(0, 100),
    };

    if (req.user?.id) {
      logData.userId = req.user.id;
    }

    if (res.statusCode >= 500) {
      logger.error(logData, 'Request completed with server error');
    } else if (res.statusCode >= 400) {
      logger.warn(logData, 'Request completed with client error');
    } else {
      logger.info(logData, 'Request completed');
    }
  });

  next();
}
