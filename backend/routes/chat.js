/**
 * routes/chat.js
 * Main chatbot endpoint: POST /api/chat
 * Uses Google Gemini with function calling for real-time steel data lookup.
 */

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getModel } = require('../ai/gemini');
const buildSystemPrompt = require('../ai/systemPrompt');
const { handleFunctionCall } = require('../ai/functionHandler');
const { searchKnowledge } = require('../db/knowledge.db');
const { logConversation } = require('../middleware/sessionLogger');
const logger = require('../utils/logger');

const router = express.Router();

// In-memory session store: Map<sessionId, Array<GeminiHistoryMessage>>
// Gemini history format: [{ role: 'user', parts: [{text}] }, { role: 'model', parts: [{text}] }]
const historyStore = new Map();
const MAX_HISTORY_PAIRS = 10; // 10 user+model pairs = 20 messages

/**
 * Get or create Gemini-format history for a session.
 * @param {string} sessionId
 * @returns {Array} Gemini history array
 */
function getHistory(sessionId) {
  if (!historyStore.has(sessionId)) {
    historyStore.set(sessionId, []);
  }
  return historyStore.get(sessionId);
}

/**
 * Trim history to keep only the last N pairs.
 * @param {Array} history
 */
function trimHistory(history) {
  // Each pair = 2 entries (user + model). Keep last MAX_HISTORY_PAIRS pairs.
  const maxEntries = MAX_HISTORY_PAIRS * 2;
  if (history.length > maxEntries) {
    history.splice(0, history.length - maxEntries);
  }
}

/**
 * POST /api/chat
 * Body: { message: string, sessionId?: string }
 * Returns: { reply, sessionId, functionCalled, timestamp }
 */
router.post('/', async (req, res) => {
  try {
    const { message, sessionId: incomingSessionId } = req.body;

    // ── Input validation ──────────────────────────────────────────────────────
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: true, message: 'message field is required.', code: 'INVALID_INPUT' });
    }
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      return res.status(400).json({ error: true, message: 'Message cannot be empty.', code: 'EMPTY_MESSAGE' });
    }
    if (trimmedMessage.length > 500) {
      return res.status(400).json({ error: true, message: 'Message too long. Max 500 characters.', code: 'MESSAGE_TOO_LONG' });
    }

    // ── Session management ────────────────────────────────────────────────────
    const sessionId =
      incomingSessionId && typeof incomingSessionId === 'string'
        ? incomingSessionId
        : uuidv4();

    const history = getHistory(sessionId);

    // ── RAG: fetch relevant knowledge base entries ────────────────────────────
    const knowledgeRows = await searchKnowledge(trimmedMessage);
    const knowledgeContext = knowledgeRows
      .map((r) => `[${r.category.toUpperCase()}] ${r.title}: ${r.content}`)
      .join('\n');

    if (knowledgeRows.length > 0) {
      logger.info('RAG context injected', { entries: knowledgeRows.map((r) => r.title) });
    }

    // ── Gemini chat session ───────────────────────────────────────────────────
    const model = getModel(buildSystemPrompt(knowledgeContext));
    const chat = model.startChat({ history });

    // First call — send user message; Gemini may reply or call a function
    let result = await chat.sendMessage(trimmedMessage);
    let response = result.response;

    let functionCalled = null;
    let reply = '';

    // ── Handle function calls ─────────────────────────────────────────────────
    // Gemini returns functionCalls() if it wants to use a tool
    const functionCalls = response.functionCalls ? response.functionCalls() : null;

    if (functionCalls && functionCalls.length > 0) {
      const fnCall = functionCalls[0]; // Process one function at a time
      functionCalled = fnCall.name;

      logger.info('Gemini function call', { function: fnCall.name, args: fnCall.args });

      // Execute the function against DB (or mock)
      const fnResultStr = await handleFunctionCall(fnCall.name, fnCall.args || {});
      const fnResult = JSON.parse(fnResultStr);

      // Send the function result back to Gemini so it can formulate a natural reply
      const result2 = await chat.sendMessage([
        {
          functionResponse: {
            name: fnCall.name,
            response: fnResult,
          },
        },
      ]);

      reply = result2.response.text();
    } else {
      // No function call — direct text response
      reply = response.text();
    }

    if (!reply || reply.trim() === '') {
      reply = "I'm sorry, I couldn't generate a response. Please try again.";
    }

    // ── Update history (text turns only — function call internals not stored) ─
    history.push({ role: 'user',  parts: [{ text: trimmedMessage }] });
    history.push({ role: 'model', parts: [{ text: reply }] });
    trimHistory(history);

    // ── Log the conversation turn ─────────────────────────────────────────────
    logConversation({ sessionId, userMessage: trimmedMessage, botReply: reply, functionCalled, ip: req.ip });

    return res.json({ reply, sessionId, functionCalled, timestamp: new Date().toISOString() });

  } catch (err) {
    logger.error('Chat endpoint error', { error: err.message, stack: err.stack });

    // Friendly fallback — never show a raw server error to the user
    return res.status(500).json({
      error: true,
      reply: "I'm having trouble right now. Please try again in a moment, or contact our team directly.",
      message: err.message,
      code: 'CHAT_ERROR',
    });
  }
});

module.exports = router;
