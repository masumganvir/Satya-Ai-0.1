// ─────────────────────────────────────────────────────────────
// AI Shield — Redis-Backed Distributed Rate Limiting
// Sliding window algorithm via rate-limiter-flexible
// Shared across ALL server instances through Redis
// ─────────────────────────────────────────────────────────────
import { RateLimiterRedis, RateLimiterMemory } from 'rate-limiter-flexible';
import redis from '../config/redis.js';
import env from '../config/env.js';
import { logger } from '../utils/logger.js';

// ── In-memory fallback limiter (used if Redis is unavailable) ──
const memoryFallback = new RateLimiterMemory({
  points: env.RATE_LIMIT.GLOBAL_MAX,
  duration: env.RATE_LIMIT.GLOBAL_WINDOW_SEC,
});

// ── Lazy-initialized Redis limiters ──
let _globalLimiter = null;
let _authLimiter = null;
let _apiLimiter = null;
let _uploadLimiter = null;

function getGlobalLimiter() {
  if (!_globalLimiter) {
    _globalLimiter = new RateLimiterRedis({
      storeClient: redis,
      keyPrefix: 'rl:global',
      points: env.RATE_LIMIT.GLOBAL_MAX,
      duration: env.RATE_LIMIT.GLOBAL_WINDOW_SEC,
      blockDuration: 0,
      insuranceLimiter: memoryFallback,
    });
  }
  return _globalLimiter;
}

function getAuthLimiter() {
  if (!_authLimiter) {
    _authLimiter = new RateLimiterRedis({
      storeClient: redis,
      keyPrefix: 'rl:auth',
      points: env.RATE_LIMIT.AUTH_MAX,
      duration: env.RATE_LIMIT.AUTH_WINDOW_SEC,
      blockDuration: 300,
      insuranceLimiter: memoryFallback,
    });
  }
  return _authLimiter;
}

function getApiLimiter() {
  if (!_apiLimiter) {
    _apiLimiter = new RateLimiterRedis({
      storeClient: redis,
      keyPrefix: 'rl:api',
      points: env.RATE_LIMIT.API_MAX,
      duration: env.RATE_LIMIT.API_WINDOW_SEC,
      blockDuration: 60,
      insuranceLimiter: memoryFallback,
    });
  }
  return _apiLimiter;
}

function getUploadLimiter() {
  if (!_uploadLimiter) {
    _uploadLimiter = new RateLimiterRedis({
      storeClient: redis,
      keyPrefix: 'rl:upload',
      points: 3,
      duration: 60,
      blockDuration: 120,
      insuranceLimiter: memoryFallback,
    });
  }
  return _uploadLimiter;
}

/**
 * Build rate limit headers for the response
 */
function setRateLimitHeaders(res, rateLimiterRes, maxPoints) {
  res.set({
    'X-RateLimit-Limit': String(maxPoints),
    'X-RateLimit-Remaining': String(Math.max(0, Math.floor(rateLimiterRes.remainingPoints))),
    'X-RateLimit-Reset': new Date(Date.now() + rateLimiterRes.msBeforeNext).toISOString(),
    'Retry-After': String(Math.ceil(rateLimiterRes.msBeforeNext / 1000)),
  });
}

/**
 * Create middleware from a rate limiter getter
 */
function createRateLimitMiddleware(getLimiter, getKey, maxPoints, name) {
  return async (req, res, next) => {
    try {
      const limiter = getLimiter();
      const key = typeof getKey === 'function' ? getKey(req) : req.ip;
      const rateLimiterRes = await limiter.consume(key);
      setRateLimitHeaders(res, rateLimiterRes, maxPoints);
      next();
    } catch (rateLimiterRes) {
      // rateLimiterRes is a RateLimiterRes when limit exceeded
      if (rateLimiterRes instanceof Error) {
        // Redis error — fail open (allow request but log)
        logger.error({ err: rateLimiterRes }, `Rate limiter [${name}] error — failing open`);
        return next();
      }

      setRateLimitHeaders(res, rateLimiterRes, maxPoints);
      logger.warn({
        ip: req.ip,
        path: req.originalUrl,
        limiter: name,
      }, 'Rate limit exceeded');

      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        message: `Too many requests. Please try again in ${Math.ceil(rateLimiterRes.msBeforeNext / 1000)} seconds.`,
        retryAfter: Math.ceil(rateLimiterRes.msBeforeNext / 1000),
      });
    }
  };
}

// ── Exported Middleware ──

/** Global: 100 req/min per IP — applied to ALL routes */
export const globalRateLimit = createRateLimitMiddleware(
  getGlobalLimiter,
  (req) => req.ip,
  env.RATE_LIMIT.GLOBAL_MAX,
  'global'
);

/** Auth: 5 req/min per IP — login/register only */
export const authRateLimit = createRateLimitMiddleware(
  getAuthLimiter,
  (req) => req.ip,
  env.RATE_LIMIT.AUTH_MAX,
  'auth'
);

/** API: 10 req/min per user — AI analysis endpoints */
export const apiRateLimit = createRateLimitMiddleware(
  getApiLimiter,
  (req) => req.user?.id || req.ip,
  env.RATE_LIMIT.API_MAX,
  'api'
);

/** Upload: 3 req/min per user — file uploads */
export const uploadRateLimit = createRateLimitMiddleware(
  getUploadLimiter,
  (req) => req.user?.id || req.ip,
  3,
  'upload'
);
