/**
 * db/connection.js
 * MySQL2 connection pool for SteelBazaar database.
 * Exports a promisified query wrapper and a startup test function.
 */

const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'steelbazaar_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 5000,
  // Automatically reconnect on lost connection
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

/**
 * Execute a parameterized SQL query against the pool.
 * @param {string} sql - Parameterized SQL string (use ? placeholders)
 * @param {Array} params - Values to bind to placeholders
 * @returns {Promise<Array>} Array of result rows
 */
async function query(sql, params = []) {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (err) {
    logger.error('DB query error', { sql, params, error: err.message });
    throw err;
  }
}

/**
 * Test the database connection on server startup.
 * Logs success or failure — does not throw so server can still boot with mocks.
 * @returns {Promise<boolean>} true if connected, false otherwise
 */
async function testConnection() {
  try {
    await pool.query('SELECT 1');
    logger.info('✅ Database connected successfully', {
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
    });
    return true;
  } catch (err) {
    logger.warn('⚠️  Database connection failed — running with mock data', {
      error: err.message,
    });
    return false;
  }
}

module.exports = { query, testConnection, pool };
