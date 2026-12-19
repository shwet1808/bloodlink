const pool = require('../config/db');

async function getMyProfile(userId) {
  const [rows] = await pool.query(
    `SELECT d.donor_id, d.blood_group, d.age, d.gender, d.last_donation_date, d.availability,
            u.name, u.email, u.phone, u.city
     FROM donors d
     JOIN users u ON d.user_id = u.user_id
     WHERE d.user_id = ?`,
    [userId]
  );
  return rows[0] || null;
}

async function updateMyProfile(userId, data) {
  const fields = [];
  const values = [];
  const allowed = ['blood_group', 'age', 'gender', 'availability'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return null;
  values.push(userId);
  await pool.query(
    `UPDATE donors SET ${fields.join(', ')} WHERE user_id = ?`,
    values
  );
  return getMyProfile(userId);
}

async function getMyDonations(userId) {
  const [donor] = await pool.query(`SELECT donor_id FROM donors WHERE user_id = ?`, [userId]);
  if (donor.length === 0) return [];
  const [rows] = await pool.query(
    `SELECT dn.donation_id, dn.donation_date, dn.units, bb.bank_name, bb.city
     FROM donations dn
     JOIN blood_banks bb ON dn.bank_id = bb.bank_id
     WHERE dn.donor_id = ?
     ORDER BY dn.donation_date DESC`,
    [donor[0].donor_id]
  );
  return rows;
}

async function searchDonors({ blood_group, city }) {
  let sql = `
    SELECT d.donor_id, d.blood_group, d.availability, d.last_donation_date,
           u.name, u.city, u.phone
    FROM donors d
    JOIN users u ON d.user_id = u.user_id
    WHERE 1=1
  `;
  const params = [];
  if (blood_group) {
    sql += ` AND d.blood_group = ?`;
    params.push(blood_group);
  }
  if (city) {
    sql += ` AND u.city = ?`;
    params.push(city);
  }
  sql += ` ORDER BY d.availability DESC, d.last_donation_date ASC`;
  const [rows] = await pool.query(sql, params);
  return rows;
}

function computeEligibility(lastDonationDate) {
  if (!lastDonationDate) return { eligible: true, daysSince: null, message: 'Never donated - eligible' };
  const last = new Date(lastDonationDate);
  const now = new Date();
  const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
  return {
    eligible: diffDays >= 90,
    daysSince: diffDays,
    message: diffDays >= 90 ? 'Eligible to donate' : `Next eligible in ${90 - diffDays} days`
  };
}

module.exports = { getMyProfile, updateMyProfile, getMyDonations, searchDonors, computeEligibility };