// ─────────────────────────────────────────────────────────────
// AI Shield — Zod Validation Schemas
// Centralized request validation for all endpoints
// ─────────────────────────────────────────────────────────────
import { z } from 'zod';

// ── Auth Schemas ──
export const registerSchema = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    role: z.enum(['user', 'investigator', 'admin']).optional().default('user'),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
};

export const refreshTokenSchema = {
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
};

// ── Analysis Schemas ──
export const analyzeChatSchema = {
  body: z.object({
    text: z.string().min(10, 'Text must be at least 10 characters').max(50000),
    caseId: z.string().uuid().optional(),
  }),
};

export const analyzeMediaSchema = {
  body: z.object({
    caseId: z.string().uuid().optional(),
  }).optional(),
};

export const listAnalysesSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED']).optional(),
  }),
};

// ── Case Schemas ──
export const createCaseSchema = {
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(200),
    description: z.string().max(5000).optional().default(''),
    category: z.enum(['DEEPFAKE', 'HARASSMENT', 'CYBERBULLYING', 'IDENTITY_THEFT', 'GENERAL']).optional().default('GENERAL'),
  }),
};

export const updateCaseSchema = {
  body: z.object({
    title: z.string().min(3).max(200).optional(),
    description: z.string().max(5000).optional(),
    status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).optional(),
    category: z.enum(['DEEPFAKE', 'HARASSMENT', 'CYBERBULLYING', 'IDENTITY_THEFT', 'GENERAL']).optional(),
  }),
};

export const listCasesSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']).optional(),
    category: z.enum(['DEEPFAKE', 'HARASSMENT', 'CYBERBULLYING', 'IDENTITY_THEFT', 'GENERAL']).optional(),
  }),
};

// ── Common Schemas ──
export const idParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid ID format'),
  }),
};

export const caseIdParamSchema = {
  params: z.object({
    caseId: z.string().uuid('Invalid case ID format'),
  }),
};
