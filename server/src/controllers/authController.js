// ─────────────────────────────────────────────────────────────
// AI Shield — Auth Controller
// ─────────────────────────────────────────────────────────────
import { authService } from '../services/authService.js';
import { asyncHandler, sendSuccess } from '../utils/helpers.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 'Registration successful', 201);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login({
      ...req.body,
      userAgent: req.headers['user-agent'],
    });
    sendSuccess(res, result, 'Login successful');
  }),

  refresh: asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await authService.refreshToken(refreshToken);
    sendSuccess(res, result, 'Token refreshed');
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.user.id, req.user.sessionId);
    sendSuccess(res, null, 'Logged out');
  }),

  logoutAll: asyncHandler(async (req, res) => {
    await authService.logoutAll(req.user.id);
    sendSuccess(res, null, 'Logged out from all devices');
  }),

  me: asyncHandler(async (req, res) => {
    sendSuccess(res, { user: req.user });
  }),
};
