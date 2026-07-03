// ─────────────────────────────────────────────────────────────
// AI Shield — Zod Validation Middleware
// Validates request body, query, and params against Zod schemas
// ─────────────────────────────────────────────────────────────
import { ZodError } from 'zod';
import { ValidationError } from '../utils/errors.js';

/**
 * Validate request data against a Zod schema
 * @param {Object} schemas - { body?: ZodSchema, query?: ZodSchema, params?: ZodSchema }
 */
export function validate(schemas) {
  return (req, res, next) => {
    const errors = [];

    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
    } catch (err) {
      if (err instanceof ZodError) {
        errors.push(...err.errors.map(e => ({
          field: `body.${e.path.join('.')}`,
          message: e.message,
        })));
      }
    }

    try {
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
    } catch (err) {
      if (err instanceof ZodError) {
        errors.push(...err.errors.map(e => ({
          field: `query.${e.path.join('.')}`,
          message: e.message,
        })));
      }
    }

    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
    } catch (err) {
      if (err instanceof ZodError) {
        errors.push(...err.errors.map(e => ({
          field: `params.${e.path.join('.')}`,
          message: e.message,
        })));
      }
    }

    if (errors.length > 0) {
      throw new ValidationError(errors);
    }

    next();
  };
}
