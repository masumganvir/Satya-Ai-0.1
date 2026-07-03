// ─────────────────────────────────────────────────────────────
// AI Shield — Route Index
// Mounts all route modules under versioned API prefix
// ─────────────────────────────────────────────────────────────
import { Router } from 'express';
import authRoutes from './auth.js';
import analyzeRoutes from './analyze.js';
import caseRoutes from './cases.js';
import { healthController } from '../controllers/healthController.js';

export function mountRoutes(app, apiVersion = 'v1') {
  const prefix = `/api/${apiVersion}`;
  const router = Router();

  // ── Health (no prefix — must be fast for load balancers) ──
  app.get('/health', healthController.check);
  app.get('/health/detailed', healthController.detailed);
  app.get('/metrics', healthController.metrics);

  // ── API Routes ──
  router.use('/auth', authRoutes);
  router.use('/analyze', analyzeRoutes);
  router.use('/cases', caseRoutes);

  // Mount all under /api/v1
  app.use(prefix, router);

  return app;
}
