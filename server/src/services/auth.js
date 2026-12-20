const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const pool = require('../config/db');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// Registers a new user and creates a donor profile if role is donor.
async function register(data) {
  const { name, email, password, phone, city, role, blood_group, age, gender } = data;
  const hashed = await bcrypt.hash(password, 10);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO users (name, email, password, phone, city, role) VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, hashed, phone, city, role]
    );

    const userId = result.insertId;

    if (role === 'donor') {
      await conn.query(
        `INSERT INTO donors (user_id, blood_group, age, gender, availability) VALUES (?, ?, ?, ?, 'Available')`,
        [userId, blood_group, age, gender]
      );
    }

    await conn.commit();

    const token = jwt.sign(
      { user_id: userId, email, role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return { user: { user_id: userId, name, email, phone, city, role }, token };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Authenticates a user by email and password and returns a JWT.
async function login(email, password) {
  const [rows] = await pool.query(
    `SELECT user_id, name, email, password, phone, city, role FROM users WHERE email = ?`,
    [email]
  );

  if (rows.length === 0) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const token = jwt.sign(
    { user_id: user.user_id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return { user: { user_id: user.user_id, name: user.name, email: user.email, phone: user.phone, city: user.city, role: user.role }, token };
}

// Fetches the authenticated user's basic profile.
async function getMe(userId) {
  const [rows] = await pool.query(
    `SELECT user_id, name, email, phone, city, role FROM users WHERE user_id = ?`,
    [userId]
  );
  return rows[0] || null;
}

module.exports = { register, login, getMe };