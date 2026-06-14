/**
 * middleware/rateLimiter.js
 * Express-rate-limit configuration for the /api/chat endpoint.
 * Limits each IP to prevent abuse and control OpenAI API costs.
 */

const rateLimit = require('express-rate-limit');

/**
 * Chat rate limiter: 30 requests per minute per IP (configurable via .env).
 */
const chatLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: true,
    message: 'Too many requests. Please wait a moment before sending another message.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
  skip: (req) => {
    // Allow admin routes through without rate limiting
    return req.path.startsWith('/api/admin');
  },
});

/**
 * Strict limiter for sensitive endpoints (admin auth attempts etc).
 */
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    error: true,
    message: 'Too many attempts. Please try again in 15 minutes.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

module.exports = { chatLimiter, strictLimiter };
