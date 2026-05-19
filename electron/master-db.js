const crypto = require('crypto');
const Database = require('better-sqlite3');
const { getMasterDatabasePath } = require('./storage');

const MASTER_SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name TEXT NOT NULL UNIQUE,
  company_db TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  company_db TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_db) REFERENCES companies(company_db) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_users_company_db ON users(company_db);
`;

const masterDb = new Database(getMasterDatabasePath());
masterDb.pragma('journal_mode = WAL');
masterDb.exec(MASTER_SCHEMA);

function hashPassword(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function ensureMasterSeed() {
  const insertCompany = masterDb.prepare('INSERT OR IGNORE INTO companies (company_name, company_db) VALUES (?, ?)');
  const insertUser = masterDb.prepare('INSERT OR IGNORE INTO users (username, password_hash, role, company_db) VALUES (?, ?, ?, ?)');

  insertCompany.run('Sky Creation', 'sky_creation.db');
  insertCompany.run('World Fashion', 'world_fashion.db');

  // Default bootstrap users for first run. Change passwords from Settings later.
  insertUser.run('skyadmin', hashPassword('sky123'), 'admin', 'sky_creation.db');
  insertUser.run('worldadmin', hashPassword('world123'), 'admin', 'world_fashion.db');
}

ensureMasterSeed();

function authenticateUser(username, password) {
  const row = masterDb.prepare(`
    SELECT u.id, u.username, u.role, u.company_db, c.company_name, u.password_hash
    FROM users u
    INNER JOIN companies c ON c.company_db = u.company_db
    WHERE u.username = ?
    LIMIT 1
  `).get(String(username || '').trim());

  if (!row || row.password_hash !== hashPassword(password)) {
    throw new Error('Invalid credentials.');
  }

  return {
    id: row.id,
    username: row.username,
    role: row.role,
    companyDb: row.company_db,
    companyName: row.company_name,
  };
}

module.exports = {
  masterDb,
  authenticateUser,
  ensureMasterSeed,
};
