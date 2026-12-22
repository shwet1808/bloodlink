const mysql = require('mysql2/promise');
const path = require('path');
// Load environment variables before reading database settings.
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// Pool settings are read from env so local MySQL and TiDB Cloud both work.
const poolConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
};

// TiDB Cloud requires TLS; DB_SSL=true enables it with relaxed cert verification.
if (process.env.DB_SSL === 'true') {
  poolConfig.ssl = { rejectUnauthorized: false };
}

const pool = mysql.createPool(poolConfig);

pool.on('error', (err) => {
  console.error('Database pool error:', err);
});

module.exports = pool;
