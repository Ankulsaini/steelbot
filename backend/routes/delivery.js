/**
 * routes/delivery.js
 * REST endpoint for delivery zone checks.
 * GET /api/delivery
 */

const express = require('express');
const { checkDelivery, getAllServiceableCities } = require('../db/delivery.db');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/delivery?city=Delhi
 */
router.get('/', async (req, res, next) => {
  try {
    const { city } = req.query;
    if (!city) {
      return res.status(400).json({ error: true, message: 'city query param is required', code: 'INVALID_INPUT' });
    }
    const result = await checkDelivery(city);
    return res.json({ success: true, data: result });
  } catch (err) {
    logger.error('GET /api/delivery error', { error: err.message });
    next(err);
  }
});

/**
 * GET /api/delivery/cities
 */
router.get('/cities', async (req, res, next) => {
  try {
    const cities = await getAllServiceableCities();
    return res.json({ success: true, count: cities.length, data: cities });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
