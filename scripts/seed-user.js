#!/usr/bin/env node
// Usage: set MYSQL_* env vars (or export them) and run:
// node scripts/seed-user.js user@example.com password

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node scripts/seed-user.js <email> <password>');
    process.exit(1);
  }
  const [email, password] = args;

  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || undefined,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });

  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      [email.toLowerCase(), hash]
    );
    console.log('Seeded user:', email, 'OK', result.insertId || result.affectedRows);
  } catch (err) {
    console.error('Failed to seed user:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
