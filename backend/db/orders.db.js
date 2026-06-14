/**
 * db/orders.db.js
 * Database queries for order tracking and order history.
 */

const { query } = require('./connection');
const logger = require('../utils/logger');

/**
 * Get order status and tracking info by order ID or reference number.
 * @param {string} orderId - Order ID or reference number provided by the customer
 * @returns {Promise<Object|null>} Order record or null if not found
 */
async function getOrderStatus(orderId) {
  try {
    // -------------------------------------------------------
    // REAL QUERY — uncomment and adjust to your schema
    // -------------------------------------------------------
    // const rows = await query(
    //   `SELECT o.order_id, o.customer_name, o.status, o.created_at,
    //           o.dispatch_date, o.expected_delivery, o.tracking_number,
    //           o.total_amount, o.items_summary
    //    FROM orders o
    //    WHERE o.order_id = ? OR o.reference_number = ?
    //    LIMIT 1`,
    //   [orderId, orderId]
    // );
    // return rows[0] || null;
    // -------------------------------------------------------

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') {
      logger.warn('getOrderStatus fell back to mock', { error: err.message });
    }

    // MOCK FALLBACK — simulates different order states
    const mockOrders = {
      'SB001': {
        order_id: 'SB001',
        customer_name: 'Ramesh Builders Pvt Ltd',
        status: 'Dispatched',
        created_at: '2024-01-13',
        dispatch_date: '2024-01-15',
        expected_delivery: '2024-01-18',
        tracking_number: 'TRK789456',
        total_amount: 292500,
        items_summary: 'Fe500 12mm TMT Bar - 5 MT',
      },
      'SB002': {
        order_id: 'SB002',
        customer_name: 'Mehta Construction',
        status: 'Processing',
        created_at: '2024-01-16',
        dispatch_date: null,
        expected_delivery: '2024-01-21',
        tracking_number: null,
        total_amount: 590000,
        items_summary: 'Fe500 16mm TMT Bar - 10 MT',
      },
      'SB003': {
        order_id: 'SB003',
        customer_name: 'Gupta Steel Works',
        status: 'Delivered',
        created_at: '2024-01-10',
        dispatch_date: '2024-01-12',
        expected_delivery: '2024-01-14',
        tracking_number: 'TRK654321',
        total_amount: 124000,
        items_summary: 'Fe415 8mm TMT Bar - 2 MT + Fe500 10mm - 0.5 MT',
      },
    };

    // Return a matching mock or a generic "not found" null
    return mockOrders[orderId.toUpperCase()] || null;
  }
}

/**
 * Get all orders associated with a customer phone number.
 * @param {string} phone - Customer phone number (10 digits)
 * @returns {Promise<Array>} Array of order summaries
 */
async function getOrdersByPhone(phone) {
  try {
    // REAL QUERY:
    // return await query(
    //   `SELECT o.order_id, o.status, o.created_at, o.total_amount, o.items_summary
    //    FROM orders o
    //    JOIN customers c ON o.customer_id = c.id
    //    WHERE c.phone = ?
    //    ORDER BY o.created_at DESC
    //    LIMIT 10`,
    //   [phone]
    // );

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getOrdersByPhone mock fallback', { error: err.message });

    // MOCK FALLBACK
    return [
      { order_id: 'SB001', status: 'Dispatched', created_at: '2024-01-13', total_amount: 292500, items_summary: 'Fe500 12mm TMT Bar - 5 MT' },
      { order_id: 'SB003', status: 'Delivered', created_at: '2024-01-10', total_amount: 124000, items_summary: 'Fe415 8mm TMT Bar - 2 MT' },
    ];
  }
}

module.exports = { getOrderStatus, getOrdersByPhone };
