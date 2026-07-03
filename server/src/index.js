// ─────────────────────────────────────────────────────────────
// AI Shield — Server Entry Point (Single Instance)
// Graceful startup + shutdown handling
// ─────────────────────────────────────────────────────────────
import { createApp } from './app.js';
import env from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import redis from './config/redis.js';
import { logger } from './utils/logger.js';

const app = createApp();
let server;

// ── Start Server ──
async function start() {
  try {
    // Connect to database (non-fatal if unavailable)
    await connectDatabase();

    // Start listening
    server = app.listen(env.PORT, () => {
      logger.info({
        port: env.PORT,
        env: env.NODE_ENV,
        pid: process.pid,
        apiVersion: env.API_VERSION,
      }, `🚀 AI Shield server running on port ${env.PORT} [${env.NODE_ENV}]`);
      logger.info(`   API: http://localhost:${env.PORT}/api/${env.API_VERSION}`);
      logger.info(`   Health: http://localhost:${env.PORT}/health`);
    });

    // Keep-alive optimization for load balancers
    server.keepAliveTimeout = 65000;   // > ALB's 60s default
    server.headersTimeout = 66000;     // > keepAliveTimeout

  } catch (err) {
    logger.fatal({ err }, '💥 Failed to start server');
    process.exit(1);
  }
}

// ── Graceful Shutdown ──
async function shutdown(signal) {
  logger.info({ signal }, '🔻 Graceful shutdown initiated...');

  // Stop accepting new connections
  if (server) {
    server.close(() => {
      logger.info('HTTP server closed');
    });
  }

  try {
    // Drain connections with timeout
    await Promise.race([
      Promise.all([
        disconnectDatabase(),
        redis.status === 'ready' ? redis.quit() : Promise.resolve(),
      ]),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Shutdown timeout')), 10000)
      ),
    ]);
    logger.info('✅ All connections closed. Goodbye.');
  } catch (err) {
    logger.error({ err }, 'Error during shutdown');
  }

  process.exit(0);
}

// ── Signal Handlers ──
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// ── Uncaught Error Handlers ──
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, '💥 Uncaught Exception — shutting down');
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason) => {
  logger.fatal({ err: reason }, '💥 Unhandled Rejection — shutting down');
  shutdown('unhandledRejection');
});

// ── Start ──
start();
