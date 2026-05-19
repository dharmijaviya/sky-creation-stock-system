const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { SCHEMA } = require('./schema');
const { getCompanyDatabasePath, getBackupDir, getTempBackupFileName } = require('./storage');

const companyDbCache = new Map();

function connectDatabase(companyDb) {
  if (companyDbCache.has(companyDb)) {
    return companyDbCache.get(companyDb);
  }

  const dbPath = getCompanyDatabasePath(companyDb);
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.exec(SCHEMA);
  companyDbCache.set(companyDb, db);
  return db;
}

function getDatabasePath(companyDb) {
  return getCompanyDatabasePath(companyDb);
}

function normalizeCompanyCode(name) {
  const words = String(name || '')
    .trim()
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return 'SC';
  if (words.length === 1) return words[0].slice(0, 2).padEnd(2, 'X');
  return `${words[0][0]}${words[words.length - 1][0]}`;
}

function nextPartyCode(db, name) {
  const prefix = normalizeCompanyCode(name);
  const row = db.prepare('SELECT party_code FROM parties WHERE party_code LIKE ? ORDER BY party_code DESC LIMIT 1').get(`${prefix}-%`);
  const current = row ? Number(row.party_code.split('-')[1]) : 0;
  return `${prefix}-${String(current + 1).padStart(3, '0')}`;
}

function nextPonForParty(db, partyId) {
  const party = db.prepare('SELECT short_code FROM parties WHERE id = ?').get(partyId);
  const prefix = (party?.short_code || 'PC').toUpperCase();
  const row = db.prepare(`
    SELECT max(CAST(substr(pon, instr(pon, '-') + 1) AS INTEGER)) as max_num FROM (
      SELECT pon FROM incoming_tp WHERE party_id = ?
      UNION ALL
      SELECT pon FROM outgoing_tp WHERE party_id = ?
    )
  `).get(partyId, partyId);
  const current = row && row.max_num ? Number(row.max_num) : 0;
  return `${prefix}-${String(current + 1).padStart(3, '0')}`.toUpperCase();
}

function findPartyById(db, id) {
  return db.prepare('SELECT * FROM parties WHERE id = ?').get(id);
}

function verifyUniqueItemNumber(db, itemNumber, ignoreIncomingId = null) {
  const incoming = ignoreIncomingId
    ? db.prepare('SELECT id FROM incoming_tp WHERE item_number = ? AND id <> ?').get(itemNumber, ignoreIncomingId)
    : db.prepare('SELECT id FROM incoming_tp WHERE item_number = ?').get(itemNumber);
  if (incoming) return false;

  const outgoing = db.prepare('SELECT id FROM outgoing_tp WHERE item_number = ?').get(itemNumber);
  return !outgoing;
}

function verifyUniquePON(db, partyId, pon, ignoreTable = null, ignoreId = null) {
  if (!pon) return true;
  const incomingRow = db.prepare(ignoreTable === 'incoming'
    ? 'SELECT id FROM incoming_tp WHERE party_id = ? AND pon = ? AND id <> ?'
    : 'SELECT id FROM incoming_tp WHERE party_id = ? AND pon = ?').get(ignoreTable === 'incoming' ? [partyId, pon, ignoreId] : [partyId, pon]);
  if (incomingRow) return false;
  const outgoingRow = db.prepare(ignoreTable === 'outgoing'
    ? 'SELECT id FROM outgoing_tp WHERE party_id = ? AND pon = ? AND id <> ?'
    : 'SELECT id FROM outgoing_tp WHERE party_id = ? AND pon = ?').get(ignoreTable === 'outgoing' ? [partyId, pon, ignoreId] : [partyId, pon]);
  return !outgoingRow;
}

function getBalanceRows(db, filters = {}) {
  const incomingWhere = [];
  const outgoingWhere = [];
  const incomingParams = [];
  const outgoingParams = [];
  const finalParams = [];

  if (filters.partyId) {
    incomingWhere.push('party_id = ?');
    outgoingWhere.push('party_id = ?');
    incomingParams.push(filters.partyId);
    outgoingParams.push(filters.partyId);
    finalParams.push(filters.partyId);
  }
  if (filters.fromDate) {
    incomingWhere.push('date(entry_date) >= date(?)');
    outgoingWhere.push('date(entry_date) >= date(?)');
    incomingParams.push(filters.fromDate);
    outgoingParams.push(filters.fromDate);
  }
  if (filters.toDate) {
    incomingWhere.push('date(entry_date) <= date(?)');
    outgoingWhere.push('date(entry_date) <= date(?)');
    incomingParams.push(filters.toDate);
    outgoingParams.push(filters.toDate);
  }

  const incomingClause = incomingWhere.length ? `WHERE ${incomingWhere.join(' AND ')}` : '';
  const outgoingClause = outgoingWhere.length ? `WHERE ${outgoingWhere.join(' AND ')}` : '';

  return db.prepare(`
    WITH incoming_totals AS (
      SELECT party_id, COALESCE(SUM(tp), 0) AS incoming_tp
      FROM incoming_tp
      ${incomingClause}
      GROUP BY party_id
    ),
    outgoing_totals AS (
      SELECT party_id, COALESCE(SUM(send_tp), 0) AS outgoing_tp
      FROM outgoing_tp
      ${outgoingClause}
      GROUP BY party_id
    )
    SELECT
      p.id AS party_id,
      p.party_name,
      p.party_code,
      COALESCE(i.incoming_tp, 0) AS incoming_tp,
      COALESCE(o.outgoing_tp, 0) AS outgoing_tp,
      COALESCE(i.incoming_tp, 0) - COALESCE(o.outgoing_tp, 0) AS balance_tp
    FROM parties p
    LEFT JOIN incoming_totals i ON i.party_id = p.id
    LEFT JOIN outgoing_totals o ON o.party_id = p.id
    ${filters.partyId ? 'WHERE p.id = ?' : ''}
    ORDER BY p.party_name ASC
  `).all(...incomingParams, ...outgoingParams, ...finalParams);
}

function getRecentActivity(db, limit = 8) {
  return db.prepare(`
    SELECT *
    FROM (
      SELECT 'IN' as kind, i.entry_date, p.party_name, i.pon, i.item_number, i.tp as amount, i.created_at
      FROM incoming_tp i
      INNER JOIN parties p ON p.id = i.party_id
      UNION ALL
      SELECT 'OUT' as kind, o.entry_date, p.party_name, o.pon, o.item_number, o.send_tp as amount, o.created_at
      FROM outgoing_tp o
      INNER JOIN parties p ON p.id = o.party_id
    )
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit);
}

function getDashboardMetrics(db) {
  const partyCount = db.prepare('SELECT COUNT(*) as value FROM parties').get().value;
  const totalIncoming = db.prepare('SELECT COALESCE(SUM(tp),0) as value FROM incoming_tp').get().value;
  const totalOutgoing = db.prepare('SELECT COALESCE(SUM(send_tp),0) as value FROM outgoing_tp').get().value;
  const negativeBalances = getBalanceRows(db).filter((row) => Number(row.balance_tp) < 0).length;

  return {
    partyCount,
    totalIncoming,
    totalOutgoing,
    negativeBalances,
    totalBalance: totalIncoming - totalOutgoing,
    recentEntries: getRecentActivity(db, 6)
  };
}

function createBackupRecord(companyDb, note = 'Manual backup') {
  const db = connectDatabase(companyDb);
  const dbPath = getDatabasePath(companyDb);
  const fileName = getTempBackupFileName(companyDb);
  const backupDir = getBackupDir(companyDb);
  const filePath = path.join(backupDir, fileName);

  fs.copyFileSync(dbPath, filePath);
  db.prepare('INSERT INTO backups (file_name, file_path, notes) VALUES (?, ?, ?)').run(fileName, filePath, note);
  return { fileName, filePath };
}

function restoreBackup(companyDb, filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('Backup file not found.');
  }
  const dbPath = getDatabasePath(companyDb);
  fs.copyFileSync(filePath, dbPath);
  return true;
}

module.exports = {
  connectDatabase,
  getDatabasePath,
  normalizeCompanyCode,
  nextPartyCode,
  nextPonForParty,
  findPartyById,
  verifyUniqueItemNumber,
  verifyUniquePON,
  getBalanceRows,
  getRecentActivity,
  getDashboardMetrics,
  createBackupRecord,
  restoreBackup,
};
