/**
 * routes/price.js
 * REST endpoint for steel pricing data.
 * GET /api/price
 */

const express = require('express');
const { getCurrentPrice, getPriceHistory } = require('../db/price.db');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/price
 * Query params: grade, size, city
 */
router.get('/', async (req, res, next) => {
  try {
    const { grade, size, city } = req.query;
    const price = await getCurrentPrice({ grade, size, city });
    return res.json({ success: true, data: price });
  } catch (err) {
    logger.error('GET /api/price error', { error: err.message });
    next(err);
  }
});

/**
 * GET /api/price/history
 * Query params: grade, days (default 7)
 */
router.get('/history', async (req, res, next) => {
  try {
    const { grade, days } = req.query;
    const history = await getPriceHistory({ grade, days: parseInt(days) || 7 });
    return res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
