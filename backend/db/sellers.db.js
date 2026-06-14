/**
 * db/sellers.db.js
 * Database queries for seller/supplier information on SteelBazaar.
 */

const { query } = require('./connection');
const logger = require('../utils/logger');

/**
 * Search for verified sellers by city and/or product category.
 * @param {Object} params
 * @param {string} [params.city] - City to find sellers in
 * @param {string} [params.category] - Product category
 * @returns {Promise<Array>} List of seller records
 */
async function searchSellers({ city, category } = {}) {
  try {
    // -------------------------------------------------------
    // REAL QUERY — uncomment and adjust to your schema
    // -------------------------------------------------------
    // const conditions = ['s.active = 1', 's.verified = 1'];
    // const params = [];
    //
    // if (city)     { conditions.push('s.city LIKE ?');     params.push(`%${city}%`); }
    // if (category) { conditions.push('sp.category LIKE ?'); params.push(`%${category}%`); }
    //
    // const sql = `
    //   SELECT s.id, s.company_name, s.city, s.state, s.rating,
    //          s.total_orders, s.response_time_hours, GROUP_CONCAT(sp.category) as categories
    //   FROM sellers s
    //   LEFT JOIN seller_products sp ON s.id = sp.seller_id
    //   WHERE ${conditions.join(' AND ')}
    //   GROUP BY s.id
    //   ORDER BY s.rating DESC, s.total_orders DESC
    //   LIMIT 5
    // `;
    // return await query(sql, params);
    // -------------------------------------------------------

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') {
      logger.warn('searchSellers fell back to mock', { error: err.message });
    }

    // MOCK FALLBACK
    return [
      { id: 1, company_name: 'Gupta Steel Traders', city: 'Delhi', state: 'Delhi', rating: 4.8, total_orders: 1240, response_time_hours: 2, categories: 'TMT Bar,MS Plate' },
      { id: 2, company_name: 'Mehta Iron & Steel', city: 'Mumbai', state: 'Maharashtra', rating: 4.6, total_orders: 980, response_time_hours: 3, categories: 'HR Coil,CR Coil' },
      { id: 3, company_name: 'Rajasthan Steel Corp', city: 'Jaipur', state: 'Rajasthan', rating: 4.5, total_orders: 720, response_time_hours: 4, categories: 'TMT Bar,Structural' },
    ];
  }
}

/**
 * Get a single seller's profile by ID.
 * @param {number} sellerId - Seller ID
 * @returns {Promise<Object|null>} Seller record or null
 */
async function getSellerById(sellerId) {
  try {
    // REAL QUERY:
    // const rows = await query(
    //   `SELECT * FROM sellers WHERE id = ? AND active = 1 LIMIT 1`,
    //   [sellerId]
    // );
    // return rows[0] || null;

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getSellerById mock fallback', { error: err.message });

    return sellerId === 1
      ? { id: 1, company_name: 'Gupta Steel Traders', city: 'Delhi', rating: 4.8, total_orders: 1240 }
      : null;
  }
}

module.exports = { searchSellers, getSellerById };
