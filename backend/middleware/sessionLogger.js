/**
 * middleware/sessionLogger.js
 * Logs every conversation turn to an in-memory store (and optionally to DB).
 * The admin dashboard reads from this store via /api/admin/conversations.
 */

const logger = require('../utils/logger');

// In-memory conversation store: Map<sessionId, ConversationRecord>
// Replace with Redis or DB persistence for production at scale.
const conversationStore = new Map();

// Tracks stats aggregated across all sessions
const stats = {
  totalConversations: 0,
  totalMessages: 0,
  functionCalls: {},
  questionFrequency: {},
  sessionsByDate: {},
};

/**
 * Log a completed chat turn to the in-memory store and aggregate stats.
 * @param {Object} params
 * @param {string} params.sessionId - Unique session identifier
 * @param {string} params.userMessage - What the user sent
 * @param {string} params.botReply - What the bot responded
 * @param {string|null} params.functionCalled - GPT function called (if any)
 * @param {string} params.ip - Client IP address
 * @returns {void}
 */
function logConversation({ sessionId, userMessage, botReply, functionCalled, ip }) {
  const timestamp = new Date().toISOString();
  const today = timestamp.split('T')[0];

  // Create or update session record
  if (!conversationStore.has(sessionId)) {
    conversationStore.set(sessionId, {
      sessionId,
      ip,
      startedAt: timestamp,
      lastActivityAt: timestamp,
      messages: [],
      messageCount: 0,
    });
    stats.totalConversations++;
    stats.sessionsByDate[today] = (stats.sessionsByDate[today] || 0) + 1;
  }

  const session = conversationStore.get(sessionId);
  session.lastActivityAt = timestamp;
  session.messageCount++;
  session.messages.push({
    role: 'user',
    content: userMessage,
    timestamp,
  });
  session.messages.push({
    role: 'assistant',
    content: botReply,
    functionCalled,
    timestamp,
  });

  // Cap stored messages per session to avoid memory bloat (keep last 40)
  if (session.messages.length > 40) {
    session.messages = session.messages.slice(-40);
  }

  // Aggregate global stats
  stats.totalMessages += 2;
  if (functionCalled) {
    stats.functionCalls[functionCalled] = (stats.functionCalls[functionCalled] || 0) + 1;
  }

  // Track question frequency (first 60 chars of user message as key)
  const questionKey = userMessage.substring(0, 60).toLowerCase().trim();
  stats.questionFrequency[questionKey] = (stats.questionFrequency[questionKey] || 0) + 1;

  logger.info('Conversation logged', { sessionId, functionCalled, messageCount: session.messageCount });
}

/**
 * Retrieve the last N sessions, sorted by most recent activity.
 * @param {number} [limit=100] - Max sessions to return
 * @returns {Array} Array of session summaries
 */
function getRecentConversations(limit = 100) {
  return Array.from(conversationStore.values())
    .sort((a, b) => new Date(b.lastActivityAt) - new Date(a.lastActivityAt))
    .slice(0, limit)
    .map((s) => ({
      sessionId: s.sessionId,
      startedAt: s.startedAt,
      lastActivityAt: s.lastActivityAt,
      messageCount: s.messageCount,
      lastMessage: s.messages[s.messages.length - 2]?.content?.substring(0, 80) || '',
    }));
}

/**
 * Retrieve full conversation history for a specific session.
 * @param {string} sessionId
 * @returns {Object|null} Full session record or null
 */
function getConversationBySessionId(sessionId) {
  return conversationStore.get(sessionId) || null;
}

/**
 * Build admin stats summary.
 * @returns {Object} Aggregated stats object
 */
function getStats() {
  const today = new Date().toISOString().split('T')[0];
  const topQuestions = Object.entries(stats.questionFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([q, count]) => ({ question: q, count }));

  return {
    total_conversations_all_time: stats.totalConversations,
    total_conversations_today: stats.sessionsByDate[today] || 0,
    total_messages: stats.totalMessages,
    function_call_breakdown: stats.functionCalls,
    top_questions: topQuestions,
  };
}

// Prune sessions older than SESSION_TIMEOUT_MINUTES to prevent memory leak
setInterval(() => {
  const timeoutMs = (parseInt(process.env.SESSION_TIMEOUT_MINUTES) || 30) * 60 * 1000;
  const cutoff = Date.now() - timeoutMs;
  for (const [id, session] of conversationStore.entries()) {
    if (new Date(session.lastActivityAt).getTime() < cutoff) {
      conversationStore.delete(id);
    }
  }
}, 5 * 60 * 1000); // Run cleanup every 5 minutes

module.exports = {
  logConversation,
  getRecentConversations,
  getConversationBySessionId,
  getStats,
};
