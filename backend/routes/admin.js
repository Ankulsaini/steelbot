/**
 * routes/admin.js
 * Admin dashboard API endpoints — all require Bearer token authentication.
 * GET /api/admin/conversations
 * GET /api/admin/stats
 * GET /api/admin/conversations/:sessionId
 */

const express = require('express');
const {
  getRecentConversations,
  getConversationBySessionId,
  getStats,
} = require('../middleware/sessionLogger');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * Bearer token auth middleware for all admin routes.
 */
function adminAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: true, message: 'Authorization header missing.', code: 'UNAUTHORIZED' });
  }

  const token = authHeader.slice(7);
  if (token !== process.env.ADMIN_TOKEN) {
    logger.warn('Invalid admin token attempt', { ip: req.ip });
    return res.status(403).json({ error: true, message: 'Invalid admin token.', code: 'FORBIDDEN' });
  }

  next();
}

router.use(adminAuth);

/**
 * GET /api/admin/conversations
 * Returns the last 100 sessions with metadata.
 */
router.get('/conversations', (req, res) => {
  const conversations = getRecentConversations(100);
  return res.json({ success: true, count: conversations.length, data: conversations });
});

/**
 * GET /api/admin/stats
 * Returns aggregated usage statistics.
 */
router.get('/stats', (req, res) => {
  const statsData = getStats();
  return res.json({ success: true, data: statsData });
});

/**
 * GET /api/admin/conversations/:sessionId
 * Returns the full message history for one session.
 */
router.get('/conversations/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const conversation = getConversationBySessionId(sessionId);
  if (!conversation) {
    return res.status(404).json({ error: true, message: 'Session not found.', code: 'NOT_FOUND' });
  }
  return res.json({ success: true, data: conversation });
});

module.exports = router;
