const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const DONOR_SEED = [
  { name: 'Aarav Sharma', email: 'donor1@hemolink.local', phone: '9876500001', city: 'Delhi', blood_group: 'O+', age: 28, gender: 'Male', last_donation_date: '2025-01-15', availability: 'Available' },
  { name: 'Priya Patel', email: 'donor2@hemolink.local', phone: '9876500002', city: 'Mumbai', blood_group: 'A+', age: 25, gender: 'Female', last_donation_date: '2026-11-10', availability: 'Available' },
  { name: 'Rohan Verma', email: 'donor3@hemolink.local', phone: '9876500003', city: 'Bangalore', blood_group: 'B+', age: 32, gender: 'Male', last_donation_date: '2025-06-20', availability: 'Available' },
  { name: 'Sneha Nair', email: 'donor4@hemolink.local', phone: '9876500004', city: 'Chennai', blood_group: 'AB+', age: 29, gender: 'Female', last_donation_date: null, availability: 'Available' },
  { name: 'Vikram Singh', email: 'donor5@hemolink.local', phone: '9876500005', city: 'Hyderabad', blood_group: 'O-', age: 35, gender: 'Male', last_donation_date: '2025-03-12', availability: 'Available' },
  { name: 'Ananya Gupta', email: 'donor6@hemolink.local', phone: '9876500006', city: 'Pune', blood_group: 'A-', age: 24, gender: 'Female', last_donation_date: '2026-10-25', availability: 'Unavailable' },
  { name: 'Karthik Rao', email: 'donor7@hemolink.local', phone: '9876500007', city: 'Kolkata', blood_group: 'B-', age: 31, gender: 'Male', last_donation_date: '2025-08-05', availability: 'Available' },
  { name: 'Meera Joshi', email: 'donor8@hemolink.local', phone: '9876500008', city: 'Ahmedabad', blood_group: 'AB-', age: 27, gender: 'Female', last_donation_date: null, availability: 'Available' },
  { name: 'Arjun Mehta', email: 'donor9@hemolink.local', phone: '9876500009', city: 'Mumbai', blood_group: 'O+', age: 30, gender: 'Male', last_donation_date: '2025-04-18', availability: 'Available' },
  { name: 'Divya Iyer', email: 'donor10@hemolink.local', phone: '9876500010', city: 'Delhi', blood_group: 'A+', age: 26, gender: 'Female', last_donation_date: '2025-09-01', availability: 'Unavailable' }
];

const REQUESTER_SEED = [
  { name: 'Apollo Care Desk', email: 'requester1@hemolink.local', phone: '9811100001', city: 'Delhi' },
  { name: 'Fortis Blood Desk', email: 'requester2@hemolink.local', phone: '9811100002', city: 'Mumbai' },
  { name: 'Manipal Coordinator', email: 'requester3@hemolink.local', phone: '9811100003', city: 'Bangalore' },
  { name: 'Max Emergency Desk', email: 'requester4@hemolink.local', phone: '9811100004', city: 'Chennai' },
  { name: 'KIMS Patient Care', email: 'requester5@hemolink.local', phone: '9811100005', city: 'Hyderabad' },
  { name: 'Ruby Hall Clinic', email: 'requester6@hemolink.local', phone: '9811100006', city: 'Pune' },
  { name: 'AMRI Hospital Desk', email: 'requester7@hemolink.local', phone: '9811100007', city: 'Kolkata' },
  { name: 'Sterling Hospital', email: 'requester8@hemolink.local', phone: '9811100008', city: 'Ahmedabad' },
  { name: 'Lilavati Desk', email: 'requester9@hemolink.local', phone: '9811100009', city: 'Mumbai' },
  { name: 'AIIMS Trauma Desk', email: 'requester10@hemolink.local', phone: '9811100010', city: 'Delhi' }
];

// Seeds admin, 10 donors, 10 requesters, 3 blood banks, 24 stock rows, and sample requests/donations.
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
    for (const d of DONOR_SEED) {
      await conn.query(
        `INSERT IGNORE INTO users (name, email, password, phone, city, role) VALUES (?, ?, ?, ?, ?, ?)`,
        [d.name, d.email, donorHash, d.phone, d.city, 'donor']
      );
      const [uRows] = await conn.query(`SELECT user_id FROM users WHERE email = ?`, [d.email]);
      if (uRows.length > 0) {
        await conn.query(
          `INSERT IGNORE INTO donors (user_id, blood_group, age, gender, last_donation_date, availability) VALUES (?, ?, ?, ?, ?, ?)`,
          [uRows[0].user_id, d.blood_group, d.age, d.gender, d.last_donation_date, d.availability]
        );
      }
    }

    const requesterHash = await bcrypt.hash('Requester@12345', 10);
    for (const r of REQUESTER_SEED) {
      await conn.query(
        `INSERT IGNORE INTO users (name, email, password, phone, city, role) VALUES (?, ?, ?, ?, ?, ?)`,
        [r.name, r.email, requesterHash, r.phone, r.city, 'requester']
      );
    }

    const banks = [
      { name: 'City Blood Bank', city: 'Delhi', address: '123 Main St, Connaught Place', phone: '011-23456789' },
      { name: 'Lifeline Blood Center', city: 'Mumbai', address: '456 Park Ave, Andheri', phone: '022-23456789' },
      { name: 'Red Cross Blood Bank', city: 'Bangalore', address: '789 MG Road, Koramangala', phone: '080-23456789' }
    ];

    const bankIds = [];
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
      bankIds.push(bankId);

      for (let i = 0; i < BLOOD_GROUPS.length; i++) {
        const bg = BLOOD_GROUPS[i];
        const units = 8 + ((bankId + i) * 3) % 18;
        await conn.query(
          `INSERT IGNORE INTO blood_stock (bank_id, blood_group, units_available) VALUES (?, ?, ?)`,
          [bankId, bg, units]
        );
      }
    }

    const [reqCountRows] = await conn.query(`SELECT COUNT(*) AS cnt FROM blood_requests`);
    if (reqCountRows[0].cnt === 0) {
      const [reqUsers] = await conn.query(`SELECT user_id, city FROM users WHERE role = 'requester' ORDER BY user_id ASC`);
      if (reqUsers.length >= 6) {
        const sampleRequests = [
          [reqUsers[0].user_id, 'Ramesh Kumar', 'O+', 2, 'Apollo Hospital', 'Delhi', '2026-12-24', 'Pending'],
          [reqUsers[1].user_id, 'Sunita Desai', 'A+', 1, 'Fortis Hospital', 'Mumbai', '2026-12-26', 'Pending'],
          [reqUsers[2].user_id, 'Kiran Hegde', 'B+', 3, 'Manipal Hospital', 'Bangalore', '2026-12-28', 'Pending'],
          [reqUsers[3].user_id, 'Lakshmi Sundaram', 'AB+', 2, 'Max Healthcare', 'Chennai', '2026-12-20', 'Approved'],
          [reqUsers[4].user_id, 'Suresh Reddy', 'O-', 1, 'KIMS Hospital', 'Hyderabad', '2026-12-22', 'Approved'],
          [reqUsers[5].user_id, 'Neha Kulkarni', 'A-', 4, 'Ruby Hall Clinic', 'Pune', '2026-12-21', 'Rejected']
        ];
        for (const sr of sampleRequests) {
          await conn.query(
            `INSERT INTO blood_requests (user_id, patient_name, blood_group, units_needed, hospital_name, city, required_date, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            sr
          );
        }
      }
    }

    const [donCountRows] = await conn.query(`SELECT COUNT(*) AS cnt FROM donations`);
    if (donCountRows[0].cnt === 0 && bankIds.length >= 3) {
      const [donorRows] = await conn.query(`SELECT donor_id FROM donors ORDER BY donor_id ASC LIMIT 4`);
      const sampleDates = ['2025-01-15', '2026-11-10', '2025-06-20', '2025-03-12'];
      for (let i = 0; i < donorRows.length; i++) {
        await conn.query(
          `INSERT INTO donations (donor_id, bank_id, donation_date, units) VALUES (?, ?, ?, ?)`,
          [donorRows[i].donor_id, bankIds[i % bankIds.length], sampleDates[i], 1]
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
