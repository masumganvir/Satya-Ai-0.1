// ─────────────────────────────────────────────────────────────
// AI Shield — Evidence / Case Service
// Manage forensic cases and evidence chain
// ─────────────────────────────────────────────────────────────
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database.js';
import { cache } from '../config/redis.js';
import { uploadFile, deleteFile, getPresignedDownloadUrl } from '../config/s3.js';
import { breakers } from '../middlewares/circuitBreaker.js';
import { NotFoundError, BadRequestError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export const caseService = {
  /**
   * Create a new forensic case
   */
  async createCase({ title, description, category, userId }) {
    const caseRecord = await prisma.case.create({
      data: {
        id: uuidv4(),
        title,
        description,
        category: category || 'GENERAL',
        status: 'OPEN',
        userId,
      },
    });

    await cache.invalidatePattern(`cache:*/cases*`);
    logger.info({ caseId: caseRecord.id, userId }, 'Case created');
    return caseRecord;
  },

  /**
   * Get case by ID with evidence
   */
  async getCase(caseId, userId) {
    const cacheKey = `case:${caseId}`;
    const cached = await cache.get(cacheKey);
    if (cached) return cached;

    const caseRecord = await prisma.case.findFirst({
      where: { id: caseId, userId },
      include: {
        evidence: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            fileName: true,
            fileType: true,
            fileSize: true,
            description: true,
            createdAt: true,
          },
        },
        analyses: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            fileName: true,
            status: true,
            results: true,
            createdAt: true,
          },
        },
      },
    });

    if (!caseRecord) throw new NotFoundError('Case');

    await cache.set(cacheKey, caseRecord, 300);
    return caseRecord;
  },

  /**
   * List user's cases (paginated)
   */
  async listCases(userId, { page = 1, limit = 20, status, category }) {
    const where = { userId };
    if (status) where.status = status;
    if (category) where.category = category;

    const [data, total] = await Promise.all([
      prisma.case.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: { select: { evidence: true, analyses: true } },
        },
      }),
      prisma.case.count({ where }),
    ]);

    return { data, total, page, limit };
  },

  /**
   * Update case status
   */
  async updateCase(caseId, userId, updates) {
    const existing = await prisma.case.findFirst({ where: { id: caseId, userId } });
    if (!existing) throw new NotFoundError('Case');

    const updated = await prisma.case.update({
      where: { id: caseId },
      data: updates,
    });

    await cache.del(`case:${caseId}`);
    await cache.invalidatePattern(`cache:*/cases*`);
    return updated;
  },
};

export const evidenceService = {
  /**
   * Upload evidence file to a case
   */
  async uploadEvidence({ file, caseId, userId, description }) {
    // Verify case exists and belongs to user
    const caseRecord = await prisma.case.findFirst({
      where: { id: caseId, userId },
    });
    if (!caseRecord) throw new NotFoundError('Case');

    // Upload to S3
    const { key, url } = await breakers.s3.execute(() =>
      uploadFile(file.buffer, file.originalname, file.mimetype, `evidence/${caseId}`)
    );

    const evidence = await prisma.evidence.create({
      data: {
        id: uuidv4(),
        caseId,
        userId,
        fileKey: key,
        fileUrl: url,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        description: description || '',
        hash: '', // In production, compute SHA-256 for chain of custody
      },
    });

    await cache.del(`case:${caseId}`);
    logger.info({ evidenceId: evidence.id, caseId }, 'Evidence uploaded');
    return evidence;
  },

  /**
   * Get download URL for evidence
   */
  async getEvidenceDownload(evidenceId, userId) {
    const evidence = await prisma.evidence.findFirst({
      where: { id: evidenceId, userId },
    });
    if (!evidence) throw new NotFoundError('Evidence');

    const downloadUrl = await getPresignedDownloadUrl(evidence.fileKey);
    return { ...evidence, downloadUrl };
  },

  /**
   * Delete evidence
   */
  async deleteEvidence(evidenceId, userId) {
    const evidence = await prisma.evidence.findFirst({
      where: { id: evidenceId, userId },
    });
    if (!evidence) throw new NotFoundError('Evidence');

    // Delete from S3
    await breakers.s3.execute(() => deleteFile(evidence.fileKey));

    // Delete from database
    await prisma.evidence.delete({ where: { id: evidenceId } });

    await cache.del(`case:${evidence.caseId}`);
    logger.info({ evidenceId, caseId: evidence.caseId }, 'Evidence deleted');
  },
};
