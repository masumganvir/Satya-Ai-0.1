// ─────────────────────────────────────────────────────────────
// AI Shield — Express Application Factory
// Creates a fully configured Express app (stateless)
// ─────────────────────────────────────────────────────────────
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import env from './config/env.js';
import { mountRoutes } from './routes/index.js';
import { globalRateLimit } from './middlewares/rateLimiter.js';
import { requestId, requestLogger } from './middlewares/requestLogger.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';

export function createApp() {
  const app = express();

  // ── Trust proxy (REQUIRED behind Nginx / ALB / Cloudflare) ──
  app.set('trust proxy', true);

  // ── Security Headers (Helmet) ──
  app.use(helmet({
    contentSecurityPolicy: env.IS_PRODUCTION ? undefined : false,
    crossOriginEmbedderPolicy: false,
  }));

  // ── CORS ──
  app.use(cors({
    origin: env.IS_PRODUCTION
      ? env.CORS_ORIGINS
      : true, // Allow all in dev
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id', 'X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset', 'Retry-After', 'X-Cache'],
    maxAge: 86400, // Preflight cache: 24h
  }));

  // ── Compression (gzip + brotli) ──
  app.use(compression({
    level: 6,
    threshold: 1024, // Only compress > 1KB
    filter: (req, res) => {
      if (req.headers['x-no-compression']) return false;
      return compression.filter(req, res);
    },
  }));

  // ── Body Parsing ──
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ── Request ID + Logging ──
  app.use(requestId);
  app.use(requestLogger);

  // ── Global Rate Limiting (Redis-backed) ──
  app.use(globalRateLimit);

  // ── Mount all API routes ──
  mountRoutes(app, env.API_VERSION);

  // ── 404 Handler ──
  app.use(notFoundHandler);

  // ── Global Error Handler (MUST be last) ──
  app.use(errorHandler);

  return app;
}
