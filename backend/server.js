/**
 * server.js
 * Express application entry point for SteelBot backend.
 * Mounts all routes, middleware, and starts the HTTP server.
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const logger = require('./utils/logger');
const { chatLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { testConnection } = require('./db/connection');

// Route imports
const chatRoute = require('./routes/chat');
const productsRoute = require('./routes/products');
const priceRoute = require('./routes/price');
const ordersRoute = require('./routes/orders');
const deliveryRoute = require('./routes/delivery');
const sellersRoute = require('./routes/sellers');
const adminRoute = require('./routes/admin');

const app = express();
const PORT = parseInt(process.env.PORT) || 3001;

// ─── CORS ───────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'https://steelbazaar.com',
  'http://localhost:3000',
  'http://localhost:8080',
  // embed.js is served as a script tag — browsers send origin of the host page
  // Allow all origins for the chatbot embed so it works on any site
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      // Allow all origins so embed.js works on any website
      // Restrict this in production by checking against allowedOrigins if needed
      callback(null, true);
    },
    credentials: true,
  })
);

// ─── BODY PARSING ────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── SERVE EMBED SCRIPT & ADMIN PANEL AS STATIC FILES ───────────────────────
// Serve frontend/embed.js at /embed.js (the 1-line website integration)
app.use(express.static(path.join(__dirname, '../frontend')));

// Serve admin panel at /admin
app.use('/admin', express.static(path.join(__dirname, '../frontend/admin')));

// ─── HEALTH CHECK ───────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'SteelBot' });
});

// ─── API ROUTES ──────────────────────────────────────────────────────────────
app.use('/api/chat', chatLimiter, chatRoute);
app.use('/api/products', productsRoute);
app.use('/api/price', priceRoute);
app.use('/api/orders', ordersRoute);
app.use('/api/delivery', deliveryRoute);
app.use('/api/sellers', sellersRoute);
app.use('/api/admin', adminRoute);

// ─── 404 & ERROR HANDLING ────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ─── START SERVER ────────────────────────────────────────────────────────────
const server = app.listen(PORT, async () => {
  logger.info(`🚀 SteelBot server running on port ${PORT}`, {
    env: process.env.NODE_ENV,
    port: PORT,
  });
  logger.info(`   Health check: http://localhost:${PORT}/health`);
  logger.info(`   Chat API:     http://localhost:${PORT}/api/chat`);
  logger.info(`   Admin panel:  http://localhost:${PORT}/admin`);

  // Test DB connection on startup (non-fatal if it fails — mocks take over)
  await testConnection();
});

// ─── GRACEFUL SHUTDOWN ───────────────────────────────────────────────────────
function shutdown(signal) {
  logger.info(`${signal} received — shutting down gracefully`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  // Force exit after 10 seconds if server doesn't close cleanly
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise rejection', { reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { error: err.message, stack: err.stack });
  process.exit(1);
});

module.exports = app;
