const pool = require('../config/db');

// Records a donation, increments bank stock, and updates donor last donation date.
async function recordDonation(data) {
  const { donor_id, bank_id, donation_date, units } = data;
  if (units <= 0) {
    const err = new Error('Units must be greater than 0');
    err.status = 400;
    throw err;
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [donor] = await conn.query(`SELECT donor_id, blood_group FROM donors WHERE donor_id = ?`, [donor_id]);
    if (donor.length === 0) {
      const err = new Error('Donor not found');
      err.status = 404;
      throw err;
    }
    const bloodGroup = donor[0].blood_group;

    const [insertResult] = await conn.query(
      `INSERT INTO donations (donor_id, bank_id, donation_date, units) VALUES (?, ?, ?, ?)`,
      [donor_id, bank_id, donation_date, units]
    );
    const donationId = insertResult.insertId;

    await conn.query(
      `INSERT INTO blood_stock (bank_id, blood_group, units_available) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE units_available = units_available + VALUES(units_available)`,
      [bank_id, bloodGroup, units]
    );

    await conn.query(
      `UPDATE donors SET last_donation_date = ? WHERE donor_id = ?`,
      [donation_date, donor_id]
    );

    await conn.commit();

    const [rows] = await conn.query(
      `SELECT dn.donation_id, dn.donation_date, dn.units, d.blood_group, bb.bank_name, bb.city
       FROM donations dn
       JOIN donors d ON dn.donor_id = d.donor_id
       JOIN blood_banks bb ON dn.bank_id = bb.bank_id
       WHERE dn.donation_id = ?`,
      [donationId]
    );
    return rows[0];
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Lists all recorded donations with donor and bank details.
async function listDonations() {
  const [rows] = await pool.query(
    `SELECT dn.donation_id, dn.donation_date, dn.units,
            d.donor_id, d.blood_group, u.name as donor_name, u.email as donor_email,
            bb.bank_name, bb.city
     FROM donations dn
     JOIN donors d ON dn.donor_id = d.donor_id
     JOIN users u ON d.user_id = u.user_id
     JOIN blood_banks bb ON dn.bank_id = bb.bank_id
     ORDER BY dn.donation_date DESC`
  );
  return rows;
}

module.exports = { recordDonation, listDonations };