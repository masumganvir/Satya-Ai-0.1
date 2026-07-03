// ─────────────────────────────────────────────────────────────
// AI Shield — Async Handler Wrapper
// Eliminates try/catch boilerplate in every controller
// ─────────────────────────────────────────────────────────────

/**
 * Wraps an async route handler and forwards errors to Express error middleware.
 * Usage: router.get('/path', asyncHandler(controller.method))
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Standard success response format
 */
export function sendSuccess(res, data = null, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Standard paginated response format
 */
export function sendPaginated(res, { data, total, page, limit }) {
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
    timestamp: new Date().toISOString(),
  });
}
