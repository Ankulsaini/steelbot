/**
 * db/delivery.db.js
 * Database queries for delivery zone availability and freight charges.
 */

const { query } = require('./connection');
const logger = require('../utils/logger');

/**
 * Check if SteelBazaar delivers to a specific city and get delivery details.
 * @param {string} city - City name to check
 * @returns {Promise<Object>} Delivery zone info (serviceable, timeline, freight)
 */
async function checkDelivery(city) {
  try {
    // -------------------------------------------------------
    // REAL QUERY — uncomment and adjust to your schema
    // -------------------------------------------------------
    // const rows = await query(
    //   `SELECT city, state, serviceable, delivery_days_min,
    //           delivery_days_max, freight_per_mt, free_delivery_above_qty
    //    FROM delivery_zones
    //    WHERE city LIKE ? AND active = 1
    //    LIMIT 1`,
    //   [`%${city}%`]
    // );
    // return rows[0] || { serviceable: false };
    // -------------------------------------------------------

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') {
      logger.warn('checkDelivery fell back to mock', { error: err.message });
    }

    // MOCK FALLBACK
    const zones = {
      delhi:      { city: 'Delhi',     state: 'Delhi',         serviceable: true, delivery_days_min: 1, delivery_days_max: 2, freight_per_mt: 800,  free_delivery_above_qty: 20 },
      noida:      { city: 'Noida',     state: 'Uttar Pradesh', serviceable: true, delivery_days_min: 1, delivery_days_max: 2, freight_per_mt: 850,  free_delivery_above_qty: 20 },
      gurgaon:    { city: 'Gurgaon',   state: 'Haryana',       serviceable: true, delivery_days_min: 1, delivery_days_max: 2, freight_per_mt: 900,  free_delivery_above_qty: 20 },
      mumbai:     { city: 'Mumbai',    state: 'Maharashtra',   serviceable: true, delivery_days_min: 3, delivery_days_max: 5, freight_per_mt: 1200, free_delivery_above_qty: 25 },
      pune:       { city: 'Pune',      state: 'Maharashtra',   serviceable: true, delivery_days_min: 3, delivery_days_max: 4, freight_per_mt: 1100, free_delivery_above_qty: 25 },
      bangalore:  { city: 'Bangalore', state: 'Karnataka',     serviceable: true, delivery_days_min: 4, delivery_days_max: 6, freight_per_mt: 1400, free_delivery_above_qty: 30 },
      chennai:    { city: 'Chennai',   state: 'Tamil Nadu',    serviceable: true, delivery_days_min: 4, delivery_days_max: 6, freight_per_mt: 1500, free_delivery_above_qty: 30 },
      hyderabad:  { city: 'Hyderabad', state: 'Telangana',     serviceable: true, delivery_days_min: 3, delivery_days_max: 5, freight_per_mt: 1300, free_delivery_above_qty: 25 },
      kolkata:    { city: 'Kolkata',   state: 'West Bengal',   serviceable: true, delivery_days_min: 4, delivery_days_max: 7, freight_per_mt: 1600, free_delivery_above_qty: 30 },
      ahmedabad:  { city: 'Ahmedabad', state: 'Gujarat',       serviceable: true, delivery_days_min: 2, delivery_days_max: 4, freight_per_mt: 1000, free_delivery_above_qty: 20 },
      surat:      { city: 'Surat',     state: 'Gujarat',       serviceable: true, delivery_days_min: 2, delivery_days_max: 4, freight_per_mt: 1050, free_delivery_above_qty: 20 },
      jaipur:     { city: 'Jaipur',    state: 'Rajasthan',     serviceable: true, delivery_days_min: 1, delivery_days_max: 3, freight_per_mt: 950,  free_delivery_above_qty: 20 },
    };

    const key = city.toLowerCase().trim();
    return zones[key] || { serviceable: false, city };
  }
}

/**
 * Get all cities where SteelBazaar delivers.
 * @returns {Promise<Array>} List of serviceable city records
 */
async function getAllServiceableCities() {
  try {
    // REAL QUERY:
    // return await query(
    //   `SELECT city, state, delivery_days_min, delivery_days_max, freight_per_mt
    //    FROM delivery_zones WHERE serviceable = 1 AND active = 1 ORDER BY city`
    // );

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getAllServiceableCities mock fallback', { error: err.message });

    // MOCK FALLBACK
    return [
      'Delhi', 'Noida', 'Gurgaon', 'Mumbai', 'Pune', 'Bangalore',
      'Chennai', 'Hyderabad', 'Kolkata', 'Ahmedabad', 'Surat', 'Jaipur',
    ].map((city) => ({ city }));
  }
}

module.exports = { checkDelivery, getAllServiceableCities };
