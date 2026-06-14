/**
 * ai/gemini.js
 * Google Gemini client setup and function declarations for SteelBot.
 * Replaces the OpenAI client — all chat logic goes through getModel().
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

if (!process.env.GEMINI_API_KEY) {
  logger.error('GEMINI_API_KEY is not set in .env');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Gemini-format function declarations ─────────────────────────────────────
// Gemini uses functionDeclarations inside a tools array — no outer "type" wrapper.
const GEMINI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: 'search_products',
        description:
          'Search for steel products by grade, size, and city. Use when the customer asks about stock availability or what products are available.',
        parameters: {
          type: 'object',
          properties: {
            grade:    { type: 'string', description: 'Steel grade e.g. Fe500, Fe550, Fe415, HR, CR, MS' },
            size:     { type: 'string', description: 'Size in mm e.g. 12mm, 16mm, 8mm' },
            city:     { type: 'string', description: 'City name in India' },
            category: { type: 'string', description: 'TMT Bar, HR Coil, CR Coil, MS Plate, Structural, Pipe' },
          },
          required: [],
        },
      },
      {
        name: 'get_price',
        description:
          "Get today's current steel price. Use when customer asks about price, rate, cost, kitna lagega.",
        parameters: {
          type: 'object',
          properties: {
            grade: { type: 'string', description: 'Steel grade e.g. Fe500, Fe550' },
            size:  { type: 'string', description: 'Size in mm e.g. 12mm, 16mm' },
            city:  { type: 'string', description: 'City for location-based price' },
          },
          required: [],
        },
      },
      {
        name: 'track_order',
        description:
          'Track order status and delivery info. Use when customer provides an order ID.',
        parameters: {
          type: 'object',
          properties: {
            order_id: { type: 'string', description: 'Order ID or reference number e.g. SB001' },
          },
          required: ['order_id'],
        },
      },
      {
        name: 'check_delivery',
        description:
          "Check if SteelBazaar delivers to a city. Use when customer asks about delivery or shipping.",
        parameters: {
          type: 'object',
          properties: {
            city: { type: 'string', description: 'City name to check delivery availability' },
          },
          required: ['city'],
        },
      },
      {
        name: 'get_all_grades',
        description: 'Get list of all steel grades and categories on SteelBazaar.',
        parameters: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
    ],
  },
];

/**
 * Create a Gemini model instance configured for SteelBot.
 * @param {string} systemPrompt - The system instruction
 * @returns {GenerativeModel} Configured Gemini model
 */
function getModel(systemPrompt) {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    tools: GEMINI_TOOLS,
    systemInstruction: systemPrompt,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800,
    },
  });
}

module.exports = { getModel };
