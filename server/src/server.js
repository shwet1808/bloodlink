const path = require('path');
// Load environment variables before any other module reads process.env.
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const fs = require('fs');
const app = require('./app');
const pool = require('./config/db');

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';
const CLIENT_DIST = path.join(__dirname, '..', '..', 'client', 'dist');

// Serve the built SPA only if it exists; API routes are handled in app.js.
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  // SPA fallback for direct client-side routes.
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

// Test the database connection, then start listening on all interfaces.
async function startServer() {
  try {
    await pool.query('SELECT 1');
    console.log('DB Connected');
  } catch (err) {
    console.error(`DB Connection Failed: ${err.message}`);
    process.exit(1);
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Server running on port ${PORT}`);
  });

  server.on('error', (err) => {
    console.error('Server error:', err);
  });

  server.on('listening', () => {
    console.log('Address:', server.address());
  });
}

startServer();

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
