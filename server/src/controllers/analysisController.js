// ─────────────────────────────────────────────────────────────
// AI Shield — Analysis Controller
// ─────────────────────────────────────────────────────────────
import { analysisService } from '../services/analysisService.js';
import { asyncHandler, sendSuccess, sendPaginated } from '../utils/helpers.js';
import { NotFoundError } from '../utils/errors.js';

export const analysisController = {
  /** POST /analyze/media — Submit media for deepfake analysis */
  analyzeMedia: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new NotFoundError('No file uploaded');
    }
    const result = await analysisService.analyzeMedia({
      file: req.file,
      userId: req.user.id,
      caseId: req.body.caseId,
    });
    sendSuccess(res, result, 'Analysis submitted', 202);
  }),

  /** POST /analyze/chat — Analyze chat text for harassment */
  analyzeChat: asyncHandler(async (req, res) => {
    const result = await analysisService.analyzeChat({
      text: req.body.text,
      userId: req.user.id,
      caseId: req.body.caseId,
    });
    sendSuccess(res, result, 'Chat analysis completed');
  }),

  /** GET /analyze/:id — Get analysis result */
  getAnalysis: asyncHandler(async (req, res) => {
    const result = await analysisService.getAnalysis(req.params.id, req.user.id);
    if (!result) throw new NotFoundError('Analysis');
    sendSuccess(res, result);
  }),

  /** GET /analyze — List user analyses */
  listAnalyses: asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, status } = req.query;
    const result = await analysisService.listAnalyses(req.user.id, {
      page: parseInt(page),
      limit: Math.min(parseInt(limit) || 20, 100),
      status,
    });
    sendPaginated(res, result);
  }),
};
