const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

async function seedDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@hemolink.local';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    const adminHash = await bcrypt.hash(adminPassword, 10);
    await conn.query(
      `INSERT IGNORE INTO users (name, email, password, phone, city, role) VALUES (?, ?, ?, ?, ?, ?)`,
      ['System Admin', adminEmail, adminHash, '9999999999', 'Delhi', 'admin']
    );

    const donorHash = await bcrypt.hash('Donor@12345', 10);
    await conn.query(
      `INSERT IGNORE INTO users (name, email, password, phone, city, role) VALUES (?, ?, ?, ?, ?, ?)`,
      ['John Donor', 'donor@hemolink.local', donorHash, '9876543210', 'Mumbai', 'donor']
    );

    const requesterHash = await bcrypt.hash('Requester@12345', 10);
    await conn.query(
      `INSERT IGNORE INTO users (name, email, password, phone, city, role) VALUES (?, ?, ?, ?, ?, ?)`,
      ['Jane Requester', 'requester@hemolink.local', requesterHash, '9876543211', 'Bangalore', 'requester']
    );

    const [donorRows] = await conn.query(`SELECT user_id FROM users WHERE email = 'donor@hemolink.local'`);
    if (donorRows.length > 0) {
      await conn.query(
        `INSERT IGNORE INTO donors (user_id, blood_group, age, gender, last_donation_date, availability) VALUES (?, ?, ?, ?, ?, ?)`,
        [donorRows[0].user_id, 'O+', 28, 'Male', '2024-01-15', 'Available']
      );
    }

    const banks = [
      { name: 'City Blood Bank', city: 'Delhi', address: '123 Main St, Connaught Place', phone: '011-23456789' },
      { name: 'Lifeline Blood Center', city: 'Mumbai', address: '456 Park Ave, Andheri', phone: '022-23456789' },
      { name: 'Red Cross Blood Bank', city: 'Bangalore', address: '789 MG Road, Koramangala', phone: '080-23456789' },
    ];

    for (const bank of banks) {
      const [existing] = await conn.query(
        `SELECT bank_id FROM blood_banks WHERE bank_name = ? AND city = ? LIMIT 1`,
        [bank.name, bank.city]
      );

      let bankId;
      if (existing.length > 0) {
        bankId = existing[0].bank_id;
      } else {
        const [result] = await conn.query(
          `INSERT INTO blood_banks (bank_name, city, address, phone) VALUES (?, ?, ?, ?)`,
          [bank.name, bank.city, bank.address, bank.phone]
        );
        bankId = result.insertId;
      }

      for (const bg of BLOOD_GROUPS) {
        const units = Math.floor(Math.random() * 20) + 5;
        await conn.query(
          `INSERT IGNORE INTO blood_stock (bank_id, blood_group, units_available) VALUES (?, ?, ?)`,
          [bankId, bg, units]
        );
      }
    }

    await conn.commit();
    console.log('Seed data inserted successfully');
  } catch (err) {
    await conn.rollback();
    console.error('Seed failed:', err);
    throw err;
  } finally {
    conn.release();
  }
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async () => {
      await pool.end();
      process.exit(1);
    });
}

module.exports = { seedDatabase };
