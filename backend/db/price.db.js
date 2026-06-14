/**
 * db/price.db.js
 * Database queries for steel pricing data.
 * Prices are location-specific and updated daily.
 */

const { query } = require('./connection');
const logger = require('../utils/logger');

/**
 * Get today's current price for a specific product.
 * @param {Object} params
 * @param {string} [params.grade] - Steel grade e.g. "Fe500"
 * @param {string} [params.size] - Size e.g. "12mm"
 * @param {string} [params.city] - City for location-based pricing
 * @returns {Promise<Object|null>} Price record or null
 */
async function getCurrentPrice({ grade, size, city } = {}) {
  try {
    // -------------------------------------------------------
    // REAL QUERY — uncomment and adjust to your schema
    // -------------------------------------------------------
    // const conditions = ['pr.active = 1', 'pr.effective_date = CURDATE()'];
    // const params = [];
    //
    // if (grade) { conditions.push('p.grade = ?');    params.push(grade); }
    // if (size)  { conditions.push('p.size = ?');     params.push(size); }
    // if (city)  { conditions.push('pr.city LIKE ?'); params.push(`%${city}%`); }
    //
    // const sql = `
    //   SELECT p.grade, p.size, pr.price_per_mt, pr.price_per_kg,
    //          pr.effective_date, pr.min_order_qty, pr.currency, pr.city
    //   FROM pricing pr
    //   JOIN products p ON pr.product_id = p.id
    //   WHERE ${conditions.join(' AND ')}
    //   ORDER BY pr.effective_date DESC
    //   LIMIT 1
    // `;
    // const rows = await query(sql, params);
    // return rows[0] || null;
    // -------------------------------------------------------

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') {
      logger.warn('getCurrentPrice fell back to mock', { error: err.message });
    }

    // MOCK FALLBACK — prices keyed by "grade-size"
    const today = new Date().toISOString().split('T')[0];
    const priceTable = {
      'fe500-12mm': { price_per_mt: 58500, price_per_kg: 58.50 },
      'fe500-16mm': { price_per_mt: 59000, price_per_kg: 59.00 },
      'fe500-20mm': { price_per_mt: 59200, price_per_kg: 59.20 },
      'fe500-25mm': { price_per_mt: 59500, price_per_kg: 59.50 },
      'fe550-12mm': { price_per_mt: 61000, price_per_kg: 61.00 },
      'fe550-16mm': { price_per_mt: 61500, price_per_kg: 61.50 },
      'fe415-8mm':  { price_per_mt: 56000, price_per_kg: 56.00 },
      'fe415-10mm': { price_per_mt: 56500, price_per_kg: 56.50 },
      'hr coil-2mm': { price_per_mt: 54000, price_per_kg: 54.00 },
      'ms plate-10mm': { price_per_mt: 62000, price_per_kg: 62.00 },
    };

    const key = `${(grade || 'fe500').toLowerCase()}-${(size || '12mm').toLowerCase()}`;
    const basePrice = priceTable[key] || { price_per_mt: 58500, price_per_kg: 58.50 };

    return {
      grade: grade || 'Fe500',
      size: size || '12mm',
      city: city || 'Delhi',
      ...basePrice,
      effective_date: today,
      min_order_qty: 1,
      currency: 'INR',
    };
  }
}

/**
 * Get historical price trend for a grade over N days.
 * @param {Object} params
 * @param {string} params.grade - Steel grade
 * @param {number} [params.days=7] - Number of days of history
 * @returns {Promise<Array>} Array of daily price records
 */
async function getPriceHistory({ grade, days = 7 } = {}) {
  try {
    // REAL QUERY:
    // return await query(
    //   `SELECT pr.effective_date, AVG(pr.price_per_mt) as avg_price_per_mt
    //    FROM pricing pr
    //    JOIN products p ON pr.product_id = p.id
    //    WHERE p.grade = ? AND pr.effective_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
    //    GROUP BY pr.effective_date ORDER BY pr.effective_date ASC`,
    //   [grade, days]
    // );

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getPriceHistory mock fallback', { error: err.message });

    // MOCK FALLBACK — generate days of fake history
    const history = [];
    const basePrice = 58500;
    for (let i = days; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      history.push({
        effective_date: d.toISOString().split('T')[0],
        avg_price_per_mt: basePrice + Math.round((Math.random() - 0.5) * 1000),
      });
    }
    return history;
  }
}

module.exports = { getCurrentPrice, getPriceHistory };
