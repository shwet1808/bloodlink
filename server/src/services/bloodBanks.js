const pool = require('../config/db');

async function listBanks(city) {
  let sql = `SELECT bank_id, bank_name, city, address, phone FROM blood_banks`;
  const params = [];
  if (city) {
    sql += ` WHERE city = ?`;
    params.push(city);
  }
  sql += ` ORDER BY bank_name`;
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function createBank(data) {
  const [result] = await pool.query(
    `INSERT INTO blood_banks (bank_name, city, address, phone) VALUES (?, ?, ?, ?)`,
    [data.bank_name, data.city, data.address, data.phone]
  );
  const bankId = result.insertId;
  const [rows] = await pool.query(`SELECT bank_id, bank_name, city, address, phone FROM blood_banks WHERE bank_id = ?`, [bankId]);
  return rows[0];
}

async function updateBank(bankId, data) {
  const fields = [];
  const values = [];
  const allowed = ['bank_name', 'city', 'address', 'phone'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return null;
  values.push(bankId);
  await pool.query(`UPDATE blood_banks SET ${fields.join(', ')} WHERE bank_id = ?`, values);
  const [rows] = await pool.query(`SELECT bank_id, bank_name, city, address, phone FROM blood_banks WHERE bank_id = ?`, [bankId]);
  return rows[0];
}

async function deleteBank(bankId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [donations] = await conn.query(`SELECT 1 FROM donations WHERE bank_id = ? LIMIT 1`, [bankId]);
    if (donations.length > 0) {
      const err = new Error('Cannot delete bank with existing donations');
      err.status = 409;
      throw err;
    }

    await conn.query(`DELETE FROM blood_stock WHERE bank_id = ?`, [bankId]);
    await conn.query(`DELETE FROM blood_banks WHERE bank_id = ?`, [bankId]);

    await conn.commit();
    return true;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function getStock(bloodGroup, city) {
  let sql = `
    SELECT bs.stock_id, bs.bank_id, bs.blood_group, bs.units_available,
           bb.bank_name, bb.city, bb.address, bb.phone
    FROM blood_stock bs
    JOIN blood_banks bb ON bs.bank_id = bb.bank_id
    WHERE 1=1
  `;
  const params = [];
  if (bloodGroup) {
    sql += ` AND bs.blood_group = ?`;
    params.push(bloodGroup);
  }
  if (city) {
    sql += ` AND bb.city = ?`;
    params.push(city);
  }
  sql += ` ORDER BY bb.bank_name, bs.blood_group`;
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function updateStock(bankId, bloodGroup, unitsAvailable) {
  await pool.query(
    `INSERT INTO blood_stock (bank_id, blood_group, units_available) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE units_available = VALUES(units_available)`,
    [bankId, bloodGroup, unitsAvailable]
  );
  const [rows] = await pool.query(
    `SELECT bs.stock_id, bs.bank_id, bs.blood_group, bs.units_available,
            bb.bank_name, bb.city
     FROM blood_stock bs
     JOIN blood_banks bb ON bs.bank_id = bb.bank_id
     WHERE bs.bank_id = ? AND bs.blood_group = ?`,
    [bankId, bloodGroup]
  );
  return rows[0];
}

async function getBanksWithStockForGroup(bloodGroup, unitsNeeded) {
  const [rows] = await pool.query(
    `SELECT bs.bank_id, bb.bank_name, bb.city, bb.address, bb.phone, bs.units_available
     FROM blood_stock bs
     JOIN blood_banks bb ON bs.bank_id = bb.bank_id
     WHERE bs.blood_group = ? AND bs.units_available >= ?
     ORDER BY bs.units_available DESC`,
    [bloodGroup, unitsNeeded]
  );
  return rows;
}

module.exports = { listBanks, createBank, updateBank, deleteBank, getStock, updateStock, getBanksWithStockForGroup };