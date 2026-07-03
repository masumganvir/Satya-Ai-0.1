// ─────────────────────────────────────────────────────────────
// AI Shield — Auth Service
// Handles user registration, login, token refresh, logout
// ─────────────────────────────────────────────────────────────
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database.js';
import { sessionStore } from '../config/redis.js';
import env from '../config/env.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

const SALT_ROUNDS = 12;

/**
 * Generate JWT access + refresh tokens
 */
function generateTokens(user, sessionId) {
  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      sid: sessionId,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );

  const refreshToken = jwt.sign(
    {
      sub: user.id,
      sid: sessionId,
      type: 'refresh',
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );

  return { accessToken, refreshToken };
}

/**
 * Parse duration string to seconds
 */
function parseDuration(duration) {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 3600;
  const [, num, unit] = match;
  const multipliers = { s: 1, m: 60, h: 3600, d: 86400 };
  return parseInt(num) * (multipliers[unit] || 3600);
}

export const authService = {
  /**
   * Register a new user
   */
  async register({ name, email, password, role = 'user' }) {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const user = await prisma.user.create({
      data: {
        id: uuidv4(),
        name,
        email,
        password: hashedPassword,
        role,
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    // Create session
    const sessionId = uuidv4();
    const tokens = generateTokens(user, sessionId);

    await sessionStore.setSession(user.id, sessionId, {
      userAgent: 'registration',
      createdAt: new Date().toISOString(),
    }, parseDuration(env.JWT_REFRESH_EXPIRES_IN));

    logger.info({ userId: user.id, email }, 'User registered');

    return { user, ...tokens };
  },

  /**
   * Login with email + password
   */
  async login({ email, password, userAgent = 'unknown' }) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, password: true, role: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Create session
    const sessionId = uuidv4();
    const { password: _, ...safeUser } = user;
    const tokens = generateTokens(safeUser, sessionId);

    await sessionStore.setSession(user.id, sessionId, {
      userAgent,
      createdAt: new Date().toISOString(),
    }, parseDuration(env.JWT_REFRESH_EXPIRES_IN));

    logger.info({ userId: user.id, email }, 'User logged in');

    return { user: safeUser, ...tokens };
  },

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken) {
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    // Verify session still exists in Redis
    const session = await sessionStore.getSession(decoded.sub, decoded.sid);
    if (!session) {
      throw new UnauthorizedError('Session expired. Please login again.');
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    // Generate new tokens (rotate)
    const newSessionId = uuidv4();
    const tokens = generateTokens(user, newSessionId);

    // Delete old session, create new
    await sessionStore.deleteSession(decoded.sub, decoded.sid);
    await sessionStore.setSession(user.id, newSessionId, {
      ...session,
      refreshedAt: new Date().toISOString(),
    }, parseDuration(env.JWT_REFRESH_EXPIRES_IN));

    return { user, ...tokens };
  },

  /**
   * Logout — revoke session
   */
  async logout(userId, sessionId) {
    await sessionStore.deleteSession(userId, sessionId);
    logger.info({ userId }, 'User logged out');
  },

  /**
   * Logout from all devices
   */
  async logoutAll(userId) {
    await sessionStore.deleteAllSessions(userId);
    logger.info({ userId }, 'User logged out from all devices');
  },
};
