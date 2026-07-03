// ─────────────────────────────────────────────────────────────
// AI Shield — BullMQ Job Queue Service
// Background job processing for heavy tasks (AI analysis, etc.)
// ─────────────────────────────────────────────────────────────
import { Queue, Worker } from 'bullmq';
import redis from '../config/redis.js';
import { logger } from '../utils/logger.js';

const connection = redis;

// ── Queues ──

export const analysisQueue = new Queue('analysis', {
  connection,
  defaultJobOptions: {
    removeOnComplete: { count: 1000, age: 86400 },  // Keep last 1000 completed, max 24h
    removeOnFail: { count: 5000, age: 604800 },     // Keep failed for 7 days
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
  },
});

export const reportQueue = new Queue('report', {
  connection,
  defaultJobOptions: {
    removeOnComplete: { count: 500 },
    removeOnFail: { count: 1000 },
    attempts: 2,
    backoff: { type: 'fixed', delay: 5000 },
  },
});

export const notificationQueue = new Queue('notification', {
  connection,
  defaultJobOptions: {
    removeOnComplete: { count: 100 },
    attempts: 3,
  },
});

// ── Add jobs ──

export async function queueAnalysis(analysisId, data) {
  const job = await analysisQueue.add('deepfake-scan', {
    analysisId,
    ...data,
  }, {
    priority: data.priority || 5,
  });
  logger.info({ jobId: job.id, analysisId }, 'Analysis job queued');
  return job;
}

export async function queueReport(reportId, data) {
  const job = await reportQueue.add('generate-pdf', {
    reportId,
    ...data,
  });
  logger.info({ jobId: job.id, reportId }, 'Report generation queued');
  return job;
}

// ── Workers (start in separate process or same process) ──

export function startWorkers() {
  const analysisWorker = new Worker('analysis', async (job) => {
    logger.info({ jobId: job.id, data: job.data }, 'Processing analysis job');

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 3000));

    // In production: call actual AI model, update database
    logger.info({ jobId: job.id }, 'Analysis job completed');
    return { success: true, processedAt: new Date().toISOString() };
  }, {
    connection,
    concurrency: 2,                  // Process 2 jobs at a time
    limiter: { max: 10, duration: 60000 }, // Max 10 jobs per minute
  });

  const reportWorker = new Worker('report', async (job) => {
    logger.info({ jobId: job.id }, 'Generating report');
    await new Promise(resolve => setTimeout(resolve, 2000));
    logger.info({ jobId: job.id }, 'Report generated');
    return { success: true };
  }, {
    connection,
    concurrency: 1,
  });

  // Worker events
  for (const worker of [analysisWorker, reportWorker]) {
    worker.on('completed', (job) => {
      logger.info({ jobId: job.id, queue: worker.name }, 'Job completed');
    });
    worker.on('failed', (job, err) => {
      logger.error({ jobId: job?.id, err, queue: worker.name }, 'Job failed');
    });
  }

  logger.info('🔧 BullMQ workers started');
  return { analysisWorker, reportWorker };
}
