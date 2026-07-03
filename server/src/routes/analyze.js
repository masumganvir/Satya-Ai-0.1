// ─────────────────────────────────────────────────────────────
// AI Shield — Analysis Routes
// ─────────────────────────────────────────────────────────────
import { Router } from 'express';
import multer from 'multer';
import { analysisController } from '../controllers/analysisController.js';
import { authenticate } from '../middlewares/auth.js';
import { apiRateLimit, uploadRateLimit } from '../middlewares/rateLimiter.js';
import { cacheResponse } from '../middlewares/cache.js';
import { validate } from '../middlewares/validate.js';
import { analyzeChatSchema, listAnalysesSchema, idParamSchema } from './schemas.js';

const router = Router();

// Multer — store in memory for S3 upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'image/jpeg', 'image/png', 'image/webp',
      'video/mp4', 'video/webm', 'video/quicktime',
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}`));
    }
  },
});

// All analysis routes require authentication
router.use(authenticate);

// Upload + analyze media (deepfake scan)
router.post('/media',
  uploadRateLimit,
  upload.single('file'),
  analysisController.analyzeMedia
);

// Analyze chat text
router.post('/chat',
  apiRateLimit,
  validate(analyzeChatSchema),
  analysisController.analyzeChat
);

// Get individual analysis result
router.get('/:id',
  validate(idParamSchema),
  cacheResponse(600),
  analysisController.getAnalysis
);

// List all analyses
router.get('/',
  validate(listAnalysesSchema),
  cacheResponse(120),
  analysisController.listAnalyses
);

export default router;
