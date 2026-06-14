/**
 * routes/orders.js
 * REST endpoint for order tracking.
 * GET /api/orders/:orderId
 */

const express = require('express');
const { getOrderStatus, getOrdersByPhone } = require('../db/orders.db');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/orders/:orderId
 */
router.get('/:orderId', async (req, res, next) => {
  try {
    const { orderId } = req.params;
    if (!orderId) {
      return res.status(400).json({ error: true, message: 'orderId is required', code: 'INVALID_INPUT' });
    }
    const order = await getOrderStatus(orderId);
    if (!order) {
      return res.status(404).json({ error: true, message: 'Order not found', code: 'NOT_FOUND' });
    }
    return res.json({ success: true, data: order });
  } catch (err) {
    logger.error('GET /api/orders error', { error: err.message });
    next(err);
  }
});

/**
 * GET /api/orders?phone=XXXXXXXXXX
 */
router.get('/', async (req, res, next) => {
  try {
    const { phone } = req.query;
    if (!phone) {
      return res.status(400).json({ error: true, message: 'phone query param is required', code: 'INVALID_INPUT' });
    }
    const orders = await getOrdersByPhone(phone);
    return res.json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
