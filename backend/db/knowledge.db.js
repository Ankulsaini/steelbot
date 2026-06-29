/**
 * db/knowledge.db.js
 * RAG (Retrieval Augmented Generation) knowledge base search.
 * Searches the knowledge_base table for entries relevant to the user's message
 * and returns them to be injected into the Gemini system prompt as context.
 */

const { query } = require('./connection');
const logger = require('../utils/logger');

// Common English/Hindi words to ignore when extracting keywords
const STOP_WORDS = new Set([
  'what', 'how', 'when', 'where', 'who', 'can', 'you', 'the', 'for',
  'are', 'and', 'but', 'this', 'that', 'with', 'have', 'will', 'your',
  'from', 'much', 'many', 'does', 'about', 'tell', 'please', 'kya',
  'kaise', 'mujhe', 'mere', 'mera', 'hai', 'hain', 'kar', 'karo',
]);

/**
 * Extract meaningful search keywords from a user message.
 * @param {string} message
 * @returns {string[]} Array of keyword strings (3+ chars, no stop words)
 */
function extractKeywords(message) {
  return message
    .toLowerCase()
    .replace(/[^a-z0-9ऀ-ॿ\s]/g, '') // keep latin + devanagari
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

/**
 * Search the knowledge_base table for entries relevant to the user's message.
 * Falls back to empty array if DB is unavailable — RAG is additive, never blocking.
 *
 * @param {string} userMessage - The raw user message
 * @returns {Promise<Array<{category: string, title: string, content: string}>>}
 */
async function searchKnowledge(userMessage) {
  try {
    const keywords = extractKeywords(userMessage);
    if (keywords.length === 0) return [];

    // Build OR conditions: each keyword matched against title, content, keywords columns
    const conditions = keywords
      .map(() => '(title LIKE ? OR content LIKE ? OR keywords LIKE ?)')
      .join(' OR ');

    const params = keywords.flatMap((w) => [`%${w}%`, `%${w}%`, `%${w}%`]);

    const sql = `
      SELECT category, title, content
      FROM knowledge_base
      WHERE active = 1
        AND (${conditions})
      ORDER BY priority DESC, id ASC
      LIMIT 5
    `;

    const rows = await query(sql, params);
    logger.info('RAG knowledge search', { keywords, resultsFound: rows.length });
    return rows;
  } catch (err) {
    // Never crash the chat — silently return empty if DB is unavailable
    logger.warn('Knowledge base search failed — skipping RAG context', { error: err.message });
    return [];
  }
}

module.exports = { searchKnowledge };
