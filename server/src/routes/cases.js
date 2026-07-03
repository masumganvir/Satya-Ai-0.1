// ─────────────────────────────────────────────────────────────
// AI Shield — Case & Evidence Routes
// ─────────────────────────────────────────────────────────────
import { Router } from 'express';
import multer from 'multer';
import { caseController, evidenceController } from '../controllers/caseController.js';
import { authenticate } from '../middlewares/auth.js';
import { apiRateLimit, uploadRateLimit } from '../middlewares/rateLimiter.js';
import { cacheResponse, invalidateCache } from '../middlewares/cache.js';
import { validate } from '../middlewares/validate.js';
import {
  createCaseSchema, updateCaseSchema, listCasesSchema,
  idParamSchema, caseIdParamSchema,
} from './schemas.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 }, // 100MB for evidence
});

// All case routes require authentication
router.use(authenticate);

// ── Cases ──
router.post('/',
  apiRateLimit,
  validate(createCaseSchema),
  caseController.create
);

router.get('/',
  validate(listCasesSchema),
  cacheResponse(120),
  caseController.list
);

router.get('/:id',
  validate(idParamSchema),
  cacheResponse(300),
  caseController.get
);

router.patch('/:id',
  validate({ ...idParamSchema, ...updateCaseSchema }),
  invalidateCache(
    (req) => `cache:*/cases*`,
    (req) => `case:${req.params.id}`
  ),
  caseController.update
);

// ── Evidence (nested under cases) ──
router.post('/:caseId/evidence',
  uploadRateLimit,
  validate(caseIdParamSchema),
  upload.single('file'),
  evidenceController.upload
);

router.get('/evidence/:id/download',
  validate(idParamSchema),
  evidenceController.download
);

router.delete('/evidence/:id',
  validate(idParamSchema),
  evidenceController.delete
);

export default router;
