const pool = require('../config/db');

// Aggregates system-wide counts and chart datasets for the admin dashboard.
async function getDashboardStats() {
  const [totalUsers] = await pool.query(`SELECT COUNT(*) as count FROM users`);
  const [totalDonors] = await pool.query(`SELECT COUNT(*) as count FROM donors`);
  const [totalRequesters] = await pool.query(`SELECT COUNT(*) as count FROM users WHERE role = 'requester'`);
  const [totalBanks] = await pool.query(`SELECT COUNT(*) as count FROM blood_banks`);
  const [totalRequests] = await pool.query(`SELECT COUNT(*) as count FROM blood_requests`);
  const [pendingRequests] = await pool.query(`SELECT COUNT(*) as count FROM blood_requests WHERE status = 'Pending'`);
  const [approvedRequests] = await pool.query(`SELECT COUNT(*) as count FROM blood_requests WHERE status = 'Approved'`);
  const [rejectedRequests] = await pool.query(`SELECT COUNT(*) as count FROM blood_requests WHERE status = 'Rejected'`);
  const [totalDonations] = await pool.query(`SELECT COUNT(*) as count FROM donations`);

  const [stockByGroup] = await pool.query(
    `SELECT blood_group, SUM(units_available) as total_units
     FROM blood_stock
     GROUP BY blood_group
     ORDER BY blood_group`
  );

  const [requestStatusCounts] = await pool.query(
    `SELECT status, COUNT(*) as count
     FROM blood_requests
     GROUP BY status`
  );

  return {
    totals: {
      users: totalUsers[0].count,
      donors: totalDonors[0].count,
      requesters: totalRequesters[0].count,
      banks: totalBanks[0].count,
      donations: totalDonations[0].count
    },
    requests: {
      total: totalRequests[0].count,
      pending: pendingRequests[0].count,
      approved: approvedRequests[0].count,
      rejected: rejectedRequests[0].count
    },
    stockByGroup,
    requestStatusCounts
  };
}

// Lists all registered donors with their user contact details.
async function listAllDonors() {
  const [rows] = await pool.query(
    `SELECT d.donor_id, u.user_id, u.name, u.email, u.phone, u.city,
            d.blood_group, d.age, d.gender, d.availability, d.last_donation_date
     FROM donors d
     JOIN users u ON d.user_id = u.user_id
     ORDER BY d.donor_id ASC`
  );
  return rows;
}

// Lists all registered requesters with their total submitted request count.
async function listAllRequesters() {
  const [rows] = await pool.query(
    `SELECT u.user_id, u.name, u.email, u.phone, u.city,
            COUNT(br.request_id) AS request_count
     FROM users u
     LEFT JOIN blood_requests br ON u.user_id = br.user_id
     WHERE u.role = 'requester'
     GROUP BY u.user_id, u.name, u.email, u.phone, u.city
     ORDER BY u.user_id ASC`
  );
  return rows;
}

module.exports = { getDashboardStats, listAllDonors, listAllRequesters };
