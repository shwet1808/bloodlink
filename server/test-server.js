const app = require('./app');
const path = require('path');
require('dotenv').config();
const express = require('express');
const PORT = process.env.PORT || 5000;
const CLIENT_DIST = path.join(__dirname, '..', '..', 'client', 'dist');
console.log('CLIENT_DIST:', CLIENT_DIST);
const fs = require('fs');
console.log('dist exists:', fs.existsSync(CLIENT_DIST));
app.use(express.static(CLIENT_DIST));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return;
  res.sendFile(path.join(CLIENT_DIST, 'index.html'));
});
const server = app.listen(PORT, () => {
  console.log('Server running on port', PORT);
  console.log('Health: http://localhost:' + PORT + '/api/health');
});
server.on('error', (err) => {
  console.error('Server error:', err);
});