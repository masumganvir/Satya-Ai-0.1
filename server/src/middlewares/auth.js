// ─────────────────────────────────────────────────────────────
// AI Shield — JWT Authentication Middleware
// Stateless auth with Redis session validation
// ─────────────────────────────────────────────────────────────
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { sessionStore } from '../config/redis.js';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';

/**
 * Verify JWT access token and attach user to request
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid authorization header');
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      sessionId: decoded.sid,
    };
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new UnauthorizedError('Token expired. Please refresh.');
    }
    throw new UnauthorizedError('Invalid token');
  }
}

/**
 * Verify JWT + validate session still exists in Redis (stricter)
 * Use for sensitive operations — ensures the session hasn't been revoked
 */
export async function authenticateStrict(req, res, next) {
  authenticate(req, res, async () => {
    const session = await sessionStore.getSession(req.user.id, req.user.sessionId);
    if (!session) {
      throw new UnauthorizedError('Session revoked. Please login again.');
    }
    req.session = session;
    next();
  });
}

/**
 * Role-based access control
 * Usage: authorize('admin', 'investigator')
 */
export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
}

/**
 * Optional auth — attaches user if token present, continues otherwise
 */
export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      role: decoded.role,
      sessionId: decoded.sid,
    };
  } catch {
    // Token invalid — proceed without user
  }
  next();
}
