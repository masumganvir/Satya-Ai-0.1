// ─────────────────────────────────────────────────────────────
// AI Shield — Health & System Controller
// Monitoring endpoints for load balancers and health checks
// ─────────────────────────────────────────────────────────────
import redis, { isRedisConnected } from '../config/redis.js';
import prisma, { isDatabaseConnected } from '../config/database.js';
import { breakers } from '../middlewares/circuitBreaker.js';
import { asyncHandler } from '../utils/helpers.js';
import os from 'os';

export const healthController = {
  /**
   * GET /health — Simple health check for load balancers
   * Must respond < 200ms for ALB/Nginx health checks
   */
  check: asyncHandler(async (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      pid: process.pid,
    });
  }),

  /**
   * GET /health/detailed — Deep health check (checks all dependencies)
   */
  detailed: asyncHandler(async (req, res) => {
    const checks = {};

    // Redis check
    if (isRedisConnected()) {
      try {
        const start = Date.now();
        await redis.ping();
        checks.redis = { status: 'healthy', latency: `${Date.now() - start}ms` };
      } catch (err) {
        checks.redis = { status: 'unhealthy', error: err.message };
      }
    } else {
      checks.redis = { status: 'disconnected', message: 'Redis not available' };
    }

    // Database check
    if (isDatabaseConnected()) {
      try {
        const start = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        checks.database = { status: 'healthy', latency: `${Date.now() - start}ms` };
      } catch (err) {
        checks.database = { status: 'unhealthy', error: err.message };
      }
    } else {
      checks.database = { status: 'disconnected', message: 'Database not available' };
    }

    // Circuit breakers status
    checks.circuitBreakers = {};
    for (const [name, breaker] of Object.entries(breakers)) {
      checks.circuitBreakers[name] = breaker.getStatus();
    }

    // System metrics
    const memUsage = process.memoryUsage();
    checks.system = {
      hostname: os.hostname(),
      pid: process.pid,
      nodeVersion: process.version,
      uptime: `${Math.floor(process.uptime())}s`,
      memory: {
        rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
      },
      cpu: os.loadavg(),
      freeMemory: `${Math.round(os.freemem() / 1024 / 1024)}MB`,
      totalMemory: `${Math.round(os.totalmem() / 1024 / 1024)}MB`,
    };

    // Server is healthy if it can respond — dependencies are optional in dev
    const isHealthy = true; // Server itself is running
    const isDegraded = !isRedisConnected() || !isDatabaseConnected();

    res.status(200).json({
      status: isDegraded ? 'degraded' : 'healthy',
      timestamp: new Date().toISOString(),
      checks,
    });
  }),

  /**
   * GET /metrics — Prometheus-compatible metrics endpoint
   */
  metrics: asyncHandler(async (req, res) => {
    const memUsage = process.memoryUsage();
    const uptime = process.uptime();

    const metrics = [
      `# HELP process_uptime_seconds Server uptime in seconds`,
      `# TYPE process_uptime_seconds gauge`,
      `process_uptime_seconds ${uptime.toFixed(2)}`,
      ``,
      `# HELP process_memory_rss_bytes Resident Set Size`,
      `# TYPE process_memory_rss_bytes gauge`,
      `process_memory_rss_bytes ${memUsage.rss}`,
      ``,
      `# HELP process_memory_heap_used_bytes Heap used`,
      `# TYPE process_memory_heap_used_bytes gauge`,
      `process_memory_heap_used_bytes ${memUsage.heapUsed}`,
      ``,
      `# HELP redis_connected Whether Redis is connected`,
      `# TYPE redis_connected gauge`,
      `redis_connected ${isRedisConnected() ? 1 : 0}`,
      ``,
      `# HELP database_connected Whether database is connected`,
      `# TYPE database_connected gauge`,
      `database_connected ${isDatabaseConnected() ? 1 : 0}`,
    ].join('\n');

    res.set('Content-Type', 'text/plain');
    res.send(metrics);
  }),
};
