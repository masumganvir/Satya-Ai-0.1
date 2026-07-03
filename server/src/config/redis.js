// ─────────────────────────────────────────────────────────────
// AI Shield — Redis Client (ioredis)
// Distributed caching, sessions, rate limiting, pub/sub
// ─────────────────────────────────────────────────────────────
import Redis from 'ioredis';
import env from './env.js';
import { logger } from '../utils/logger.js';

const redisOptions = {
  maxRetriesPerRequest: null,       // Required by BullMQ
  enableReadyCheck: true,
  lazyConnect: true,                // Don't connect until first command
  retryStrategy(times) {
    if (times > 3) {
      // Stop retrying in dev — Redis is optional
      return null;
    }
    const delay = Math.min(times * 500, 3000);
    if (times === 1) {
      logger.warn(`Redis reconnecting... will retry ${3} times`);
    }
    return delay;
  },
  reconnectOnError(err) {
    const targetErrors = ['READONLY', 'ECONNRESET', 'ETIMEDOUT'];
    return targetErrors.some(e => err.message.includes(e));
  },
};

if (env.REDIS_PASSWORD) {
  redisOptions.password = env.REDIS_PASSWORD;
}

if (env.REDIS_TLS) {
  redisOptions.tls = { rejectUnauthorized: false };
}

// ── Primary client (commands) ──
const redis = new Redis(env.REDIS_URL, redisOptions);

// ── Track connection state ──
let redisConnected = false;
let redisErrorLogged = false;

// ── Event handlers ──
redis.on('connect', () => {
  redisConnected = true;
  redisErrorLogged = false;
  logger.info('✅ Redis connected');
});
redis.on('error', (err) => {
  redisConnected = false;
  if (!redisErrorLogged) {
    redisErrorLogged = true;
    logger.warn('⚠️  Redis not available — server running without cache/sessions');
  }
});
redis.on('close', () => {
  redisConnected = false;
});

// Try to connect (non-blocking)
redis.connect().catch(() => {
  if (!redisErrorLogged) {
    redisErrorLogged = true;
    logger.warn('⚠️  Redis not reachable — all features work, caching disabled');
  }
});

// ── Cache helpers (gracefully handle Redis being down) ──
export const cache = {
  /**
   * Get cached value (auto JSON parse)
   */
  async get(key) {
    if (!redisConnected) return null;
    try {
      const data = await redis.get(key);
      if (!data) return null;
      try {
        return JSON.parse(data);
      } catch {
        return data;
      }
    } catch {
      return null;
    }
  },

  /**
   * Set cache with TTL in seconds (auto JSON stringify)
   */
  async set(key, value, ttlSeconds = 300) {
    if (!redisConnected) return;
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      await redis.set(key, serialized, 'EX', ttlSeconds);
    } catch {
      // Silently fail — caching is optional
    }
  },

  /**
   * Delete cache key(s)
   */
  async del(...keys) {
    if (!redisConnected || keys.length === 0) return;
    try {
      await redis.del(...keys);
    } catch {
      // Silently fail
    }
  },

  /**
   * Invalidate all keys matching a pattern
   */
  async invalidatePattern(pattern) {
    if (!redisConnected) return 0;
    try {
      const stream = redis.scanStream({ match: pattern, count: 100 });
      const pipeline = redis.pipeline();
      let count = 0;

      return new Promise((resolve) => {
        stream.on('data', (keys) => {
          for (const key of keys) {
            pipeline.del(key);
            count++;
          }
        });
        stream.on('end', async () => {
          if (count > 0) await pipeline.exec();
          resolve(count);
        });
        stream.on('error', () => resolve(0));
      });
    } catch {
      return 0;
    }
  },

  /**
   * Check if key exists
   */
  async exists(key) {
    if (!redisConnected) return false;
    try {
      return (await redis.exists(key)) === 1;
    } catch {
      return false;
    }
  },

  /**
   * Increment a counter
   */
  async incr(key, ttlSeconds) {
    if (!redisConnected) return 0;
    try {
      const val = await redis.incr(key);
      if (val === 1 && ttlSeconds) {
        await redis.expire(key, ttlSeconds);
      }
      return val;
    } catch {
      return 0;
    }
  },
};

// ── Session helpers (gracefully handle Redis being down) ──
export const sessionStore = {
  async setSession(userId, sessionId, data, ttlSeconds = 604800) {
    if (!redisConnected) return;
    try {
      const key = `session:${userId}:${sessionId}`;
      await redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
    } catch {
      // Session storage fails silently in dev
    }
  },

  async getSession(userId, sessionId) {
    if (!redisConnected) return { fallback: true }; // Allow in dev without Redis
    try {
      const key = `session:${userId}:${sessionId}`;
      const data = await redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async deleteSession(userId, sessionId) {
    if (!redisConnected) return;
    try {
      const key = `session:${userId}:${sessionId}`;
      await redis.del(key);
    } catch {
      // Silently fail
    }
  },

  async deleteAllSessions(userId) {
    if (!redisConnected) return;
    try {
      const stream = redis.scanStream({ match: `session:${userId}:*`, count: 100 });
      const pipeline = redis.pipeline();

      return new Promise((resolve) => {
        stream.on('data', (keys) => {
          for (const key of keys) pipeline.del(key);
        });
        stream.on('end', async () => {
          await pipeline.exec();
          resolve();
        });
        stream.on('error', () => resolve());
      });
    } catch {
      // Silently fail
    }
  },
};

export function isRedisConnected() {
  return redisConnected;
}

export default redis;
