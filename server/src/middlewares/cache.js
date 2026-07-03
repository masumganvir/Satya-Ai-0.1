// ─────────────────────────────────────────────────────────────
// AI Shield — Redis Cache Middleware
// Caches GET responses automatically, invalidates on mutations
// ─────────────────────────────────────────────────────────────
import { cache } from '../config/redis.js';
import { logger } from '../utils/logger.js';

/**
 * Cache GET responses in Redis
 * @param {number} ttlSeconds - Time to live in seconds (default 5 min)
 * @param {Function} keyFn - Custom key generator (optional)
 */
export function cacheResponse(ttlSeconds = 300, keyFn = null) {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') return next();

    const cacheKey = keyFn
      ? `cache:${keyFn(req)}`
      : `cache:${req.originalUrl}:${req.user?.id || 'anon'}`;

    try {
      const cached = await cache.get(cacheKey);
      if (cached) {
        logger.debug({ cacheKey }, 'Cache HIT');
        res.set('X-Cache', 'HIT');
        res.set('X-Cache-Key', cacheKey);
        return res.json(cached);
      }
    } catch (err) {
      logger.warn({ err, cacheKey }, 'Cache read error — proceeding without cache');
    }

    // Store original res.json to intercept response
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
      // Only cache successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          await cache.set(cacheKey, body, ttlSeconds);
          logger.debug({ cacheKey, ttl: ttlSeconds }, 'Cache SET');
        } catch (err) {
          logger.warn({ err, cacheKey }, 'Cache write error');
        }
      }
      res.set('X-Cache', 'MISS');
      return originalJson(body);
    };

    next();
  };
}

/**
 * Invalidate cache for a specific pattern when data changes
 * Use as middleware on POST/PUT/DELETE routes
 */
export function invalidateCache(...patterns) {
  return async (req, res, next) => {
    // Intercept response to invalidate after successful mutation
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        for (const pattern of patterns) {
          const resolvedPattern = typeof pattern === 'function' ? pattern(req) : pattern;
          await cache.invalidatePattern(resolvedPattern);
        }
      }
      return originalJson(body);
    };
    next();
  };
}
