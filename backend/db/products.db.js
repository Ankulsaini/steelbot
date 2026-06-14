/**
 * db/products.db.js
 * All database queries related to steel products and stock.
 * Each function tries the real DB query first; falls back to mock data
 * if the DB is unavailable (useful for development without a DB).
 */

const { query } = require('./connection');
const logger = require('../utils/logger');

// Flag set to false if DB is unavailable — toggled by connection.js
let useRealDB = true;

/**
 * Search for products by grade, size, city, and/or category.
 * @param {Object} params
 * @param {string} [params.grade] - e.g. "Fe500"
 * @param {string} [params.size] - e.g. "12mm"
 * @param {string} [params.city] - e.g. "Delhi"
 * @param {string} [params.category] - e.g. "TMT Bar"
 * @returns {Promise<Array>} Array of matching product+stock records
 */
async function searchProducts({ grade, size, city, category } = {}) {
  try {
    // -------------------------------------------------------
    // REAL QUERY — uncomment and adjust column/table names to match your schema
    // -------------------------------------------------------
    // const conditions = ['p.active = 1'];
    // const params = [];
    //
    // if (grade) { conditions.push('p.grade LIKE ?'); params.push(`%${grade}%`); }
    // if (size)  { conditions.push('p.size = ?');      params.push(size); }
    // if (city)  { conditions.push('s.city LIKE ?');   params.push(`%${city}%`); }
    // if (category) { conditions.push('p.category LIKE ?'); params.push(`%${category}%`); }
    //
    // const sql = `
    //   SELECT p.id, p.grade, p.size, p.weight_per_meter, p.unit, p.category,
    //          s.available_quantity, s.city, s.warehouse_name
    //   FROM products p
    //   JOIN stock s ON p.id = s.product_id
    //   WHERE ${conditions.join(' AND ')}
    //   ORDER BY s.available_quantity DESC
    //   LIMIT 10
    // `;
    // return await query(sql, params);
    // -------------------------------------------------------

    throw new Error('USE_MOCK'); // Remove this line when real DB is ready
  } catch (err) {
    if (err.message !== 'USE_MOCK') {
      logger.warn('searchProducts fell back to mock', { error: err.message });
    }

    // MOCK FALLBACK
    const mock = [
      { id: 1, grade: 'Fe500', size: '12mm', weight_per_meter: 0.888, available_quantity: 500, unit: 'MT', category: 'TMT Bar', city: 'Delhi', warehouse_name: 'Delhi Central Yard' },
      { id: 2, grade: 'Fe500', size: '16mm', weight_per_meter: 1.578, available_quantity: 320, unit: 'MT', category: 'TMT Bar', city: 'Delhi', warehouse_name: 'Delhi Central Yard' },
      { id: 3, grade: 'Fe550', size: '20mm', weight_per_meter: 2.469, available_quantity: 180, unit: 'MT', category: 'TMT Bar', city: 'Mumbai', warehouse_name: 'Bhiwandi Warehouse' },
      { id: 4, grade: 'Fe415', size: '8mm', weight_per_meter: 0.395, available_quantity: 450, unit: 'MT', category: 'TMT Bar', city: 'Pune', warehouse_name: 'Pune Industrial Zone' },
      { id: 5, grade: 'HR Coil', size: '2mm', weight_per_meter: null, available_quantity: 200, unit: 'MT', category: 'HR Coil', city: 'Delhi', warehouse_name: 'Delhi Central Yard' },
      { id: 6, grade: 'MS Plate', size: '10mm', weight_per_meter: null, available_quantity: 90, unit: 'MT', category: 'MS Plate', city: 'Chennai', warehouse_name: 'Chennai Port Yard' },
    ];

    // Filter mock data to simulate real query behavior
    return mock.filter((p) => {
      if (grade && !p.grade.toLowerCase().includes(grade.toLowerCase())) return false;
      if (size && p.size !== size) return false;
      if (city && !p.city.toLowerCase().includes(city.toLowerCase())) return false;
      if (category && !p.category.toLowerCase().includes(category.toLowerCase())) return false;
      return true;
    });
  }
}

/**
 * Get a single product by its ID.
 * @param {number} id - Product ID
 * @returns {Promise<Object|null>} Product record or null
 */
async function getProductById(id) {
  try {
    // REAL QUERY:
    // const rows = await query(
    //   `SELECT p.*, s.available_quantity, s.city, s.warehouse_name
    //    FROM products p
    //    LEFT JOIN stock s ON p.id = s.product_id
    //    WHERE p.id = ? AND p.active = 1 LIMIT 1`,
    //   [id]
    // );
    // return rows[0] || null;

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getProductById mock fallback', { error: err.message });

    // MOCK FALLBACK
    const mocks = { 1: { id: 1, grade: 'Fe500', size: '12mm', category: 'TMT Bar', available_quantity: 500, city: 'Delhi' } };
    return mocks[id] || null;
  }
}

/**
 * Get all unique steel grades available on the platform.
 * @returns {Promise<Array>} List of grade objects
 */
async function getAllGrades() {
  try {
    // REAL QUERY:
    // return await query(
    //   `SELECT DISTINCT grade, category FROM products WHERE active = 1 ORDER BY category, grade`
    // );

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getAllGrades mock fallback', { error: err.message });

    // MOCK FALLBACK
    return [
      { grade: 'Fe415', category: 'TMT Bar' },
      { grade: 'Fe500', category: 'TMT Bar' },
      { grade: 'Fe500D', category: 'TMT Bar' },
      { grade: 'Fe550', category: 'TMT Bar' },
      { grade: 'Fe550D', category: 'TMT Bar' },
      { grade: 'HR Coil', category: 'Coil' },
      { grade: 'CR Coil', category: 'Coil' },
      { grade: 'MS Plate', category: 'Plate' },
      { grade: 'GI Sheet', category: 'Sheet' },
      { grade: 'Structural Steel', category: 'Structural' },
    ];
  }
}

/**
 * Get all product categories on the platform.
 * @returns {Promise<Array>} List of category strings
 */
async function getAllCategories() {
  try {
    // REAL QUERY:
    // return await query(`SELECT DISTINCT category FROM products WHERE active = 1 ORDER BY category`);

    throw new Error('USE_MOCK');
  } catch (err) {
    if (err.message !== 'USE_MOCK') logger.warn('getAllCategories mock fallback', { error: err.message });

    // MOCK FALLBACK
    return [
      { category: 'TMT Bar' },
      { category: 'HR Coil' },
      { category: 'CR Coil' },
      { category: 'MS Plate' },
      { category: 'GI Sheet' },
      { category: 'Structural' },
      { category: 'Pipe & Tube' },
    ];
  }
}

module.exports = { searchProducts, getProductById, getAllGrades, getAllCategories };
