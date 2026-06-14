/**
 * routes/products.js
 * REST endpoint for direct product queries (used by the admin panel and external integrations).
 * GET /api/products
 */

const express = require('express');
const { searchProducts, getAllCategories } = require('../db/products.db');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/products
 * Query params: grade, size, city, category
 */
router.get('/', async (req, res, next) => {
  try {
    const { grade, size, city, category } = req.query;
    const products = await searchProducts({ grade, size, city, category });
    return res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    logger.error('GET /api/products error', { error: err.message });
    next(err);
  }
});

/**
 * GET /api/products/categories
 */
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await getAllCategories();
    return res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
