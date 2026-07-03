// ─────────────────────────────────────────────────────────────
// AI Shield — Case & Evidence Controller
// ─────────────────────────────────────────────────────────────
import { caseService, evidenceService } from '../services/caseService.js';
import { asyncHandler, sendSuccess, sendPaginated } from '../utils/helpers.js';
import { BadRequestError } from '../utils/errors.js';

export const caseController = {
  create: asyncHandler(async (req, res) => {
    const result = await caseService.createCase({
      ...req.body,
      userId: req.user.id,
    });
    sendSuccess(res, result, 'Case created', 201);
  }),

  get: asyncHandler(async (req, res) => {
    const result = await caseService.getCase(req.params.id, req.user.id);
    sendSuccess(res, result);
  }),

  list: asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, status, category } = req.query;
    const result = await caseService.listCases(req.user.id, {
      page: parseInt(page),
      limit: Math.min(parseInt(limit) || 20, 100),
      status,
      category,
    });
    sendPaginated(res, result);
  }),

  update: asyncHandler(async (req, res) => {
    const result = await caseService.updateCase(req.params.id, req.user.id, req.body);
    sendSuccess(res, result, 'Case updated');
  }),
};

export const evidenceController = {
  upload: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new BadRequestError('No file uploaded');
    }
    const result = await evidenceService.uploadEvidence({
      file: req.file,
      caseId: req.params.caseId,
      userId: req.user.id,
      description: req.body.description,
    });
    sendSuccess(res, result, 'Evidence uploaded', 201);
  }),

  download: asyncHandler(async (req, res) => {
    const result = await evidenceService.getEvidenceDownload(req.params.id, req.user.id);
    sendSuccess(res, result);
  }),

  delete: asyncHandler(async (req, res) => {
    await evidenceService.deleteEvidence(req.params.id, req.user.id);
    sendSuccess(res, null, 'Evidence deleted');
  }),
};
