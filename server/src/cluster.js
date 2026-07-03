// ─────────────────────────────────────────────────────────────
// AI Shield — Cluster Mode (Multi-Core Scaling)
// Forks one worker per CPU core for maximum throughput
// ─────────────────────────────────────────────────────────────
import cluster from 'node:cluster';
import os from 'node:os';
import { logger } from './utils/logger.js';

const numCPUs = os.cpus().length;
const WORKER_COUNT = process.env.CLUSTER_WORKERS === 'auto'
  ? numCPUs
  : parseInt(process.env.CLUSTER_WORKERS || numCPUs, 10);

if (cluster.isPrimary) {
  logger.info({
    pid: process.pid,
    workers: WORKER_COUNT,
    cpus: numCPUs,
  }, `🏭 Primary process starting ${WORKER_COUNT} workers`);

  // Fork workers
  for (let i = 0; i < WORKER_COUNT; i++) {
    cluster.fork();
  }

  // Restart crashed workers
  cluster.on('exit', (worker, code, signal) => {
    logger.error({
      workerId: worker.id,
      pid: worker.process.pid,
      code,
      signal,
    }, '💀 Worker died — restarting...');

    // Delay restart to prevent crash loop
    setTimeout(() => {
      cluster.fork();
    }, 1000);
  });

  cluster.on('online', (worker) => {
    logger.info({
      workerId: worker.id,
      pid: worker.process.pid,
    }, '✅ Worker online');
  });

  // Graceful shutdown — kill all workers
  const shutdown = (signal) => {
    logger.info({ signal }, '🔻 Primary shutting down all workers...');
    for (const id in cluster.workers) {
      cluster.workers[id].process.kill(signal);
    }
    setTimeout(() => process.exit(0), 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

} else {
  // Workers import and run the actual server
  await import('./index.js');
}
