/**
 * routes/sellers.js
 * REST endpoint for seller/supplier directory.
 * GET /api/sellers
 */

const express = require('express');
const { searchSellers, getSellerById } = require('../db/sellers.db');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/sellers?city=Delhi&category=TMT+Bar
 */
router.get('/', async (req, res, next) => {
  try {
    const { city, category } = req.query;
    const sellers = await searchSellers({ city, category });
    return res.json({ success: true, count: sellers.length, data: sellers });
  } catch (err) {
    logger.error('GET /api/sellers error', { error: err.message });
    next(err);
  }
});

/**
 * GET /api/sellers/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const seller = await getSellerById(parseInt(req.params.id));
    if (!seller) {
      return res.status(404).json({ error: true, message: 'Seller not found', code: 'NOT_FOUND' });
    }
    return res.json({ success: true, data: seller });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
