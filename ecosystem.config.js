/**
 * ecosystem.config.js
 * PM2 process manager configuration for SteelBot production deployment.
 * Usage: pm2 start ecosystem.config.js
 */

module.exports = {
  apps: [
    {
      name: 'steelbot',
      script: 'backend/server.js',
      instances: 2,
      exec_mode: 'cluster',

      // Restart on memory overuse (e.g. memory leak in long-running sessions)
      max_memory_restart: '500M',

      // Environment variables (override with .env file)
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },

      // Logs
      error_file: './logs/pm2-error.log',
      out_file:   './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,

      // Auto-restart settings
      watch: false, // Set to true only in dev
      autorestart: true,
      restart_delay: 3000,
      max_restarts: 10,

      // Graceful shutdown
      kill_timeout: 10000,
      wait_ready: true,
      listen_timeout: 8000,
    },
  ],
};
