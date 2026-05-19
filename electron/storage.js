const fs = require('fs');
const path = require('path');
const { app } = require('electron');

function getDataDir() {
  const dataDir = path.join(app.getPath('userData'), 'sky-creation-stock');
  fs.mkdirSync(dataDir, { recursive: true });
  return dataDir;
}

function sanitizeCompanyDb(companyDb) {
  const candidate = String(companyDb || '').trim().toLowerCase();
  if (!/^[a-z0-9_]+\.db$/.test(candidate)) {
    throw new Error('Invalid company database name.');
  }
  return candidate;
}

function getMasterDatabasePath() {
  return path.join(getDataDir(), 'master.db');
}

function getCompanyDatabasePath(companyDb) {
  const dbFile = sanitizeCompanyDb(companyDb);
  const companyDir = path.join(getDataDir(), 'companies');
  fs.mkdirSync(companyDir, { recursive: true });
  return path.join(companyDir, dbFile);
}

function getBackupDir(companyDb) {
  const dbFile = sanitizeCompanyDb(companyDb).replace('.db', '');
  const backupDir = path.join(getDataDir(), 'backups', dbFile);
  fs.mkdirSync(backupDir, { recursive: true });
  return backupDir;
}

function getTempBackupFileName(companyDb) {
  const dbFile = sanitizeCompanyDb(companyDb).replace('.db', '');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return `${dbFile}-backup-${stamp}.sqlite`;
}

module.exports = {
  getDataDir,
  sanitizeCompanyDb,
  getMasterDatabasePath,
  getCompanyDatabasePath,
  getBackupDir,
  getTempBackupFileName
};
