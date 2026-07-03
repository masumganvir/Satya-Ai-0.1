// ─────────────────────────────────────────────────────────────
// AI Shield — Prisma Database Client
// Connection pooling + graceful shutdown
// ─────────────────────────────────────────────────────────────
import { PrismaClient } from '@prisma/client';
import env from './env.js';
import { logger } from '../utils/logger.js';

let prisma = null;
let dbConnected = false;

try {
  prisma = new PrismaClient({
    datasources: {
      db: { url: env.DATABASE_URL },
    },
    log: env.IS_PRODUCTION
      ? [{ level: 'error', emit: 'event' }]
      : [
          { level: 'error', emit: 'event' },
          { level: 'warn', emit: 'event' },
        ],
  });

  // ── Log events ──
  prisma.$on('error', (e) => {
    logger.error({ err: e }, 'Prisma error');
  });
} catch (err) {
  logger.warn('⚠️  Prisma client creation failed — database features disabled');
  // Create a proxy that logs warnings for any operation
  prisma = new Proxy({}, {
    get(target, prop) {
      if (prop === '$connect' || prop === '$disconnect') {
        return async () => {};
      }
      if (prop === '$on') {
        return () => {};
      }
      if (prop === '$queryRaw') {
        return async () => { throw new Error('Database not available'); };
      }
      // Return a proxy for model operations
      return new Proxy({}, {
        get() {
          return async () => {
            throw new Error('Database not available');
          };
        }
      });
    }
  });
}

/**
 * Test the database connection
 */
export async function connectDatabase() {
  try {
    await prisma.$connect();
    dbConnected = true;
    logger.info('✅ Database connected (PostgreSQL via Prisma)');
  } catch (err) {
    dbConnected = false;
    logger.warn('⚠️  Database connection failed — server running without database');
    logger.warn(`   To fix: ensure PostgreSQL is running and DATABASE_URL is correct`);
    logger.warn(`   Current: ${env.DATABASE_URL.replace(/\/\/.*@/, '//***@')}`);
  }
}

/**
 * Disconnect gracefully
 */
export async function disconnectDatabase() {
  try {
    await prisma.$disconnect();
    logger.info('Database disconnected');
  } catch {
    // Already disconnected or never connected
  }
}

export function isDatabaseConnected() {
  return dbConnected;
}

export default prisma;
