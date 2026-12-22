const path = require('path');
// Load environment variables before configuring CORS or other middleware.
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { errorHandler, notFound } = require('./middleware/error');
const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donors');
const bloodBankRoutes = require('./routes/bloodBanks');
const requestRoutes = require('./routes/requests');
const adminRoutes = require('./routes/admin');

const app = express();

// Trust Render's proxy so rate limiting sees the real client IP.
app.set('trust proxy', 1);
app.use(helmet());

// Build allowed origins from CLIENT_ORIGIN (comma-separated) plus local Vite dev ports.
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? []
  : ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'];
if (process.env.CLIENT_ORIGIN) {
  for (const origin of process.env.CLIENT_ORIGIN.split(',')) {
    const trimmed = origin.trim().replace(/\/$/, '');
    if (trimmed) allowedOrigins.push(trimmed);
  }
}
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalized)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true
}));
// Parse JSON request bodies for all API routes.
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' }
});
app.use('/api/auth', authLimiter);

// Health check for Render and uptime monitors.
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'OK', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/blood-banks', bloodBankRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
