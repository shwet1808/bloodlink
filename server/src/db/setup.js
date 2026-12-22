const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
// Load environment variables before reading database settings.
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

// TiDB Cloud requires TLS; DB_SSL=true enables it with relaxed cert verification.
const sslConfig = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

async function runSchema() {
  const dbName = process.env.DB_NAME || 'blood_donor_db';
  const schemaPath = path.join(__dirname, '..', '..', '..', 'database', 'schema.sql');
  const rawSql = fs.readFileSync(schemaPath, 'utf8').replace(/^\s*--.*$/gm, '');
  // Run each table statement separately and ignore the hardcoded database lines so DB_NAME is used.
  const statements = rawSql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !/^CREATE DATABASE/i.test(s) && !/^USE\s/i.test(s));

  // Connect to the server first so the target database can be created if missing.
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ...(sslConfig ? { ssl: sslConfig } : {}),
    multipleStatements: true
  });

  try {
    const safeDbName = dbName.replace(/`/g, '``');
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.query(`USE \`${safeDbName}\``);
    for (const stmt of statements) {
      await conn.query(stmt);
    }
    console.log('Schema applied successfully');
  } finally {
    await conn.end();
  }
}

async function runSeed() {
  const { seedDatabase } = require('./seed');
  await seedDatabase();
}

async function main() {
  try {
    await runSchema();
    if (process.env.SEED_DEMO === 'true') {
      await runSeed();
    }
    console.log('Database setup completed');
    process.exit(0);
  } catch (err) {
    console.error('Database setup failed:', err);
    process.exit(1);
  }
}

main();
