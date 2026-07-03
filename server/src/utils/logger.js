// ─────────────────────────────────────────────────────────────
// AI Shield — Pino Logger
// Structured JSON logging for production, pretty for dev
// ─────────────────────────────────────────────────────────────
import pino from 'pino';
import env from '../config/env.js';

const devTransport = {
  target: 'pino-pretty',
  options: {
    colorize: true,
    translateTime: 'HH:MM:ss.l',
    ignore: 'pid,hostname',
    singleLine: false,
  },
};

export const logger = pino({
  level: env.LOG_LEVEL,
  ...(env.IS_PRODUCTION
    ? {
        // Production: JSON logs for aggregation (ELK, Datadog, CloudWatch)
        formatters: {
          level(label) {
            return { level: label };
          },
        },
        timestamp: pino.stdTimeFunctions.isoTime,
        redact: {
          paths: ['req.headers.authorization', 'req.headers.cookie', '*.password', '*.token'],
          censor: '[REDACTED]',
        },
      }
    : {
        // Development: pretty-printed human-readable logs
        transport: devTransport,
      }),
});

/**
 * Create a child logger with request context
 */
export function createRequestLogger(req) {
  return logger.child({
    requestId: req.id || req.headers['x-request-id'] || 'unknown',
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
  });
}

export default logger;
