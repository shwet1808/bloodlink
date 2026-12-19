const pool = require('../config/db');

async function getDashboardStats() {
  const [totalDonors] = await pool.query(`SELECT COUNT(*) as count FROM donors`);
  const [totalRequesters] = await pool.query(`SELECT COUNT(*) as count FROM users WHERE role = 'requester'`);
  const [totalBanks] = await pool.query(`SELECT COUNT(*) as count FROM blood_banks`);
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
      donors: totalDonors[0].count,
      requesters: totalRequesters[0].count,
      banks: totalBanks[0].count,
      donations: totalDonations[0].count
    },
    requests: {
      pending: pendingRequests[0].count,
      approved: approvedRequests[0].count,
      rejected: rejectedRequests[0].count
    },
    stockByGroup,
    requestStatusCounts
  };
}

module.exports = { getDashboardStats };