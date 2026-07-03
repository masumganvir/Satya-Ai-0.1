// ─────────────────────────────────────────────────────────────
// AI Shield — Circuit Breaker Pattern
// Prevents cascading failures by stopping calls to failing services
// ─────────────────────────────────────────────────────────────
import { logger } from '../utils/logger.js';
import { ServiceUnavailableError } from '../utils/errors.js';

const STATE = {
  CLOSED: 'CLOSED',       // Normal operation
  OPEN: 'OPEN',           // Failing — reject all requests
  HALF_OPEN: 'HALF_OPEN', // Testing if service recovered
};

export class CircuitBreaker {
  /**
   * @param {string} name - Identifier for this breaker
   * @param {Object} options
   * @param {number} options.failureThreshold - Failures before opening (default 5)
   * @param {number} options.resetTimeout - Ms before trying again (default 30s)
   * @param {number} options.halfOpenMax - Max requests in half-open (default 1)
   */
  constructor(name, options = {}) {
    this.name = name;
    this.state = STATE.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
    this.failureThreshold = options.failureThreshold || 5;
    this.resetTimeout = options.resetTimeout || 30000;
    this.halfOpenMax = options.halfOpenMax || 1;
    this.halfOpenCount = 0;
  }

  /**
   * Execute a function through the circuit breaker
   */
  async execute(fn) {
    if (this.state === STATE.OPEN) {
      // Check if enough time passed to try again
      if (Date.now() - this.lastFailureTime >= this.resetTimeout) {
        this.state = STATE.HALF_OPEN;
        this.halfOpenCount = 0;
        logger.info({ breaker: this.name }, 'Circuit breaker → HALF_OPEN');
      } else {
        throw new ServiceUnavailableError(this.name);
      }
    }

    if (this.state === STATE.HALF_OPEN && this.halfOpenCount >= this.halfOpenMax) {
      throw new ServiceUnavailableError(this.name);
    }

    try {
      if (this.state === STATE.HALF_OPEN) this.halfOpenCount++;
      const result = await fn();
      this._onSuccess();
      return result;
    } catch (err) {
      this._onFailure();
      throw err;
    }
  }

  _onSuccess() {
    if (this.state === STATE.HALF_OPEN) {
      this.state = STATE.CLOSED;
      this.failureCount = 0;
      logger.info({ breaker: this.name }, 'Circuit breaker → CLOSED (recovered)');
    }
    this.failureCount = Math.max(0, this.failureCount - 1);
  }

  _onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold) {
      this.state = STATE.OPEN;
      logger.error({
        breaker: this.name,
        failures: this.failureCount,
      }, 'Circuit breaker → OPEN (service failing)');
    }
  }

  getStatus() {
    return {
      name: this.name,
      state: this.state,
      failureCount: this.failureCount,
      lastFailureTime: this.lastFailureTime,
    };
  }
}

// ── Pre-configured breakers for common services ──
export const breakers = {
  database: new CircuitBreaker('database', { failureThreshold: 3, resetTimeout: 15000 }),
  redis: new CircuitBreaker('redis', { failureThreshold: 5, resetTimeout: 10000 }),
  s3: new CircuitBreaker('s3', { failureThreshold: 3, resetTimeout: 30000 }),
  aiService: new CircuitBreaker('ai-service', { failureThreshold: 2, resetTimeout: 60000 }),
};
