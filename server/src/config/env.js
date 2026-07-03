// ─────────────────────────────────────────────────────────────
// AI Shield — Centralized Environment Configuration
// Single source of truth for all env vars with validation
// ─────────────────────────────────────────────────────────────
import 'dotenv/config';

const requiredEnvVars = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    console.error(`❌ FATAL: Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

const env = {
  // ── Server ──
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 4000,
  API_VERSION: process.env.API_VERSION || 'v1',
  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(s => s.trim()),
  IS_PRODUCTION: process.env.NODE_ENV === 'production',

  // ── Database ──
  DATABASE_URL: process.env.DATABASE_URL,

  // ── Redis ──
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  REDIS_PASSWORD: process.env.REDIS_PASSWORD || undefined,
  REDIS_TLS: process.env.REDIS_TLS === 'true',

  // ── JWT ──
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // ── AWS S3 ──
  AWS_REGION: process.env.AWS_REGION || 'ap-south-1',
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
  AWS_S3_BUCKET: process.env.AWS_S3_BUCKET || 'ai-shield-evidence',
  AWS_S3_ENDPOINT: process.env.AWS_S3_ENDPOINT || undefined,

  // ── CDN ──
  CDN_BASE_URL: process.env.CDN_BASE_URL || '',
  CDN_ENABLED: process.env.CDN_ENABLED === 'true',

  // ── Rate Limiting ──
  RATE_LIMIT: {
    GLOBAL_MAX: parseInt(process.env.RATE_LIMIT_GLOBAL_MAX, 10) || 100,
    GLOBAL_WINDOW_SEC: parseInt(process.env.RATE_LIMIT_GLOBAL_WINDOW_SEC, 10) || 60,
    AUTH_MAX: parseInt(process.env.RATE_LIMIT_AUTH_MAX, 10) || 5,
    AUTH_WINDOW_SEC: parseInt(process.env.RATE_LIMIT_AUTH_WINDOW_SEC, 10) || 60,
    API_MAX: parseInt(process.env.RATE_LIMIT_API_MAX, 10) || 10,
    API_WINDOW_SEC: parseInt(process.env.RATE_LIMIT_API_WINDOW_SEC, 10) || 60,
  },

  // ── Logging ──
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',

  // ── Sentry ──
  SENTRY_DSN: process.env.SENTRY_DSN || '',

  // ── Cluster ──
  CLUSTER_WORKERS: process.env.CLUSTER_WORKERS || 'auto',
};

export default env;
