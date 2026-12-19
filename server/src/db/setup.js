const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

async function runSchema() {
  const schemaPath = path.join(__dirname, '..', '..', '..', 'database', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);

  // Connect without database first
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  });

  try {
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