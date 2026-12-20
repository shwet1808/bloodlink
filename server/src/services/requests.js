const pool = require('../config/db');

// Creates a new blood request with Pending status.
async function createRequest(userId, data) {
  const { patient_name, blood_group, units_needed, hospital_name, city, required_date } = data;
  const [result] = await pool.query(
    `INSERT INTO blood_requests (user_id, patient_name, blood_group, units_needed, hospital_name, city, required_date, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
    [userId, patient_name, blood_group, units_needed, hospital_name, city, required_date]
  );
  const [rows] = await pool.query(
    `SELECT request_id, user_id, patient_name, blood_group, units_needed, hospital_name, city, required_date, status
     FROM blood_requests WHERE request_id = ?`,
    [result.insertId]
  );
  return rows[0];
}

// Lists all blood requests submitted by a specific requester.
async function getMyRequests(userId) {
  const [rows] = await pool.query(
    `SELECT request_id, patient_name, blood_group, units_needed, hospital_name, city, required_date, status
     FROM blood_requests WHERE user_id = ? ORDER BY request_id DESC`,
    [userId]
  );
  return rows;
}

// Lists all blood requests for admin review with optional status filter.
async function listAllRequests(status) {
  let sql = `SELECT br.request_id, br.patient_name, br.blood_group, br.units_needed, br.hospital_name, br.city, br.required_date, br.status, u.name as requester_name, u.email as requester_email
             FROM blood_requests br
             JOIN users u ON br.user_id = u.user_id`;
  const params = [];
  if (status) {
    sql += ` WHERE br.status = ?`;
    params.push(status);
  }
  sql += ` ORDER BY br.request_id DESC`;
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Approves a pending request and decrements bank stock inside a transaction.
async function approveRequest(requestId, bankId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [requests] = await conn.query(
      `SELECT request_id, blood_group, units_needed, status FROM blood_requests WHERE request_id = ? FOR UPDATE`,
      [requestId]
    );
    if (requests.length === 0) {
      const err = new Error('Request not found');
      err.status = 404;
      throw err;
    }
    const req = requests[0];
    if (req.status !== 'Pending') {
      const err = new Error('Request already processed');
      err.status = 409;
      throw err;
    }

    const [stock] = await conn.query(
      `SELECT units_available FROM blood_stock WHERE bank_id = ? AND blood_group = ? FOR UPDATE`,
      [bankId, req.blood_group]
    );
    if (stock.length === 0 || stock[0].units_available < req.units_needed) {
      const err = new Error('Insufficient stock at selected bank');
      err.status = 409;
      throw err;
    }

    await conn.query(
      `UPDATE blood_stock SET units_available = units_available - ? WHERE bank_id = ? AND blood_group = ?`,
      [req.units_needed, bankId, req.blood_group]
    );

    await conn.query(
      `UPDATE blood_requests SET status = 'Approved' WHERE request_id = ?`,
      [requestId]
    );

    await conn.commit();

    const [updated] = await conn.query(
      `SELECT request_id, patient_name, blood_group, units_needed, hospital_name, city, required_date, status
       FROM blood_requests WHERE request_id = ?`,
      [requestId]
    );
    return updated[0];
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Rejects a pending blood request without modifying stock.
async function rejectRequest(requestId) {
  const [result] = await pool.query(
    `UPDATE blood_requests SET status = 'Rejected' WHERE request_id = ? AND status = 'Pending'`,
    [requestId]
  );
  if (result.affectedRows === 0) {
    const err = new Error('Request not found or already processed');
    err.status = 404;
    throw err;
  }
  const [rows] = await pool.query(
    `SELECT request_id, patient_name, blood_group, units_needed, hospital_name, city, required_date, status
     FROM blood_requests WHERE request_id = ?`,
    [requestId]
  );
  return rows[0];
}

module.exports = { createRequest, getMyRequests, listAllRequests, approveRequest, rejectRequest };