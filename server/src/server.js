const path = require('path');
// Load environment variables before any other module reads process.env.
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const fs = require('fs');
const app = require('./app');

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

// Listen on all interfaces so Render and other cloud platforms can reach the app.
const server = app.listen(PORT, HOST, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Health endpoint: /api/health');
});

server.on('error', (err) => {
  console.error('Server error:', err);
});

server.on('listening', () => {
  console.log('Server listening event fired');
  console.log('Address:', server.address());
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});