const mysql = require("mysql2/promise");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

// Enable SSL for TiDB Cloud when DB_SSL=true.
const ssl =
  process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined;

// Create connection pool from environment variables.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl,
  waitForConnections: true,
  connectionLimit: 10,
});

// Test database connection and print clear success or error message.
async function testDbConnection() {
  try {
    const conn = await pool.getConnection();
    console.log(
      `✅ DB Connected: ${process.env.DB_HOST} / ${process.env.DB_NAME}`,
    );
    conn.release();
    return true;
  } catch (err) {
    console.error("❌ DB Connection Failed:", err.message);
    return false;
  }
}

module.exports = pool;
module.exports.testDbConnection = testDbConnection;
