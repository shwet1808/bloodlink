const pool = require('../config/db');

// Fetches the authenticated donor profile joined with user details.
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

// Updates donor profile fields and user contact/city fields.
async function updateMyProfile(userId, data) {
  const donorFields = [];
  const donorValues = [];
  const allowedDonor = ['blood_group', 'age', 'gender', 'availability'];
  for (const key of allowedDonor) {
    if (data[key] !== undefined) {
      donorFields.push(`${key} = ?`);
      donorValues.push(data[key]);
    }
  }

  const userFields = [];
  const userValues = [];
  const allowedUser = ['phone', 'city'];
  for (const key of allowedUser) {
    if (data[key] !== undefined) {
      userFields.push(`${key} = ?`);
      userValues.push(data[key]);
    }
  }

  if (donorFields.length === 0 && userFields.length === 0) return null;

  if (donorFields.length > 0) {
    donorValues.push(userId);
    await pool.query(
      `UPDATE donors SET ${donorFields.join(', ')} WHERE user_id = ?`,
      donorValues
    );
  }

  if (userFields.length > 0) {
    userValues.push(userId);
    await pool.query(
      `UPDATE users SET ${userFields.join(', ')} WHERE user_id = ?`,
      userValues
    );
  }

  return getMyProfile(userId);
}

// Lists all blood donations recorded for the authenticated donor.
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

// Searches donors by optional blood group and city filters.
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

// Lists pending blood requests matching the donor's blood group or city with requester contact info.
async function getMatchingRequests(userId) {
  const profile = await getMyProfile(userId);
  if (!profile) return [];

  const [rows] = await pool.query(
    `SELECT br.request_id, br.patient_name, br.blood_group, br.units_needed,
            br.hospital_name, br.city, br.required_date, br.status,
            u.name AS requester_name, u.phone AS requester_phone, u.email AS requester_email,
            (br.blood_group = ? AND br.city = ?) AS exact_match
     FROM blood_requests br
     JOIN users u ON br.user_id = u.user_id
     WHERE br.status = 'Pending'
       AND (br.blood_group = ? OR br.city = ?)
     ORDER BY exact_match DESC, (br.blood_group = ?) DESC, br.required_date ASC`,
    [profile.blood_group, profile.city, profile.blood_group, profile.city, profile.blood_group]
  );
  return rows;
}

// Computes 90-day donation eligibility status from last donation date.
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

module.exports = { getMyProfile, updateMyProfile, getMyDonations, searchDonors, getMatchingRequests, computeEligibility };
