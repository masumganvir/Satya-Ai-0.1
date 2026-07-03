// ─────────────────────────────────────────────────────────────
// AI Shield — Auth Routes
// ─────────────────────────────────────────────────────────────
import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { authRateLimit } from '../middlewares/rateLimiter.js';
import { validate } from '../middlewares/validate.js';
import { registerSchema, loginSchema, refreshTokenSchema } from './schemas.js';

const router = Router();

// Public routes (rate limited strictly)
router.post('/register', authRateLimit, validate(registerSchema), authController.register);
router.post('/login',    authRateLimit, validate(loginSchema),    authController.login);
router.post('/refresh',  authRateLimit, validate(refreshTokenSchema), authController.refresh);

// Protected routes
router.post('/logout',     authenticate, authController.logout);
router.post('/logout-all', authenticate, authController.logoutAll);
router.get('/me',          authenticate, authController.me);

export default router;
