// ─────────────────────────────────────────────────────────────
// AI Shield — Analysis Service
// Deepfake detection + chat analysis with caching & circuit breaker
// ─────────────────────────────────────────────────────────────
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database.js';
import { cache } from '../config/redis.js';
import { uploadFile, getPresignedDownloadUrl } from '../config/s3.js';
import { breakers } from '../middlewares/circuitBreaker.js';
import { logger } from '../utils/logger.js';
import { BadRequestError } from '../utils/errors.js';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const analysisService = {
  /**
   * Submit media for deepfake analysis
   */
  async analyzeMedia({ file, userId, caseId }) {
    // Validate file
    const allAllowed = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES];
    if (!allAllowed.includes(file.mimetype)) {
      throw new BadRequestError(`Invalid file type: ${file.mimetype}. Allowed: ${allAllowed.join(', ')}`);
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestError(`File too large. Maximum: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
    }

    // Upload to S3 via circuit breaker
    const { key, url } = await breakers.s3.execute(() =>
      uploadFile(file.buffer, file.originalname, file.mimetype, `analysis/${userId}`)
    );

    // Create analysis record
    const analysis = await breakers.database.execute(() =>
      prisma.analysis.create({
        data: {
          id: uuidv4(),
          userId,
          caseId: caseId || null,
          fileKey: key,
          fileUrl: url,
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: file.size,
          status: 'PENDING',
          results: null,
        },
      })
    );

    logger.info({ analysisId: analysis.id, userId, fileType: file.mimetype }, 'Analysis submitted');

    // In production, this would be queued via BullMQ
    // For now, simulate async processing
    this._processAnalysis(analysis.id).catch(err => {
      logger.error({ err, analysisId: analysis.id }, 'Analysis processing failed');
    });

    return analysis;
  },

  /**
   * Simulate AI analysis processing
   * In production, this would be a BullMQ worker
   */
  async _processAnalysis(analysisId) {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const results = {
      overallScore: Math.random() * 100,
      isDeepfake: Math.random() > 0.5,
      confidence: 85 + Math.random() * 15,
      judges: [
        { name: 'Neural Network Detector', score: Math.random() * 100, verdict: 'SUSPICIOUS' },
        { name: 'Frequency Analysis', score: Math.random() * 100, verdict: 'AUTHENTIC' },
        { name: 'Metadata Inspector', score: Math.random() * 100, verdict: 'INCONCLUSIVE' },
        { name: 'GAN Fingerprint', score: Math.random() * 100, verdict: 'SUSPICIOUS' },
        { name: 'Facial Landmark Analyzer', score: Math.random() * 100, verdict: 'AUTHENTIC' },
        { name: 'Compression Artifact Detector', score: Math.random() * 100, verdict: 'AUTHENTIC' },
      ],
      processedAt: new Date().toISOString(),
    };

    await prisma.analysis.update({
      where: { id: analysisId },
      data: {
        status: 'COMPLETED',
        results,
      },
    });

    // Invalidate any cached results
    await cache.invalidatePattern(`cache:*/analyze/*`);

    logger.info({ analysisId, isDeepfake: results.isDeepfake }, 'Analysis completed');
  },

  /**
   * Get analysis by ID (cached)
   */
  async getAnalysis(analysisId, userId) {
    const cacheKey = `analysis:${analysisId}`;
    const cached = await cache.get(cacheKey);
    if (cached) return cached;

    const analysis = await prisma.analysis.findFirst({
      where: { id: analysisId, userId },
    });

    if (!analysis) return null;

    // Generate fresh presigned URL if needed
    if (analysis.fileKey) {
      analysis.downloadUrl = await getPresignedDownloadUrl(analysis.fileKey);
    }

    await cache.set(cacheKey, analysis, 600); // Cache for 10 min
    return analysis;
  },

  /**
   * List user's analyses (paginated)
   */
  async listAnalyses(userId, { page = 1, limit = 20, status }) {
    const where = { userId };
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      prisma.analysis.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          fileName: true,
          fileType: true,
          status: true,
          results: true,
          createdAt: true,
        },
      }),
      prisma.analysis.count({ where }),
    ]);

    return { data, total, page, limit };
  },

  /**
   * Analyze chat/text for harassment
   */
  async analyzeChat({ text, userId, caseId }) {
    if (!text || text.length < 10) {
      throw new BadRequestError('Text must be at least 10 characters');
    }

    // Simulate AI text analysis
    const results = {
      overallThreatLevel: Math.random() > 0.7 ? 'HIGH' : Math.random() > 0.4 ? 'MEDIUM' : 'LOW',
      categories: {
        harassment: Math.random() * 100,
        threats: Math.random() * 100,
        hateSpeech: Math.random() * 100,
        sexualContent: Math.random() * 100,
        manipulation: Math.random() * 100,
      },
      flaggedSegments: [],
      processedAt: new Date().toISOString(),
    };

    const analysis = await prisma.analysis.create({
      data: {
        id: uuidv4(),
        userId,
        caseId: caseId || null,
        fileType: 'text/plain',
        fileName: 'chat-analysis',
        fileSize: Buffer.byteLength(text, 'utf8'),
        status: 'COMPLETED',
        results,
      },
    });

    logger.info({ analysisId: analysis.id, threatLevel: results.overallThreatLevel }, 'Chat analysis completed');

    return { ...analysis, results };
  },
};
