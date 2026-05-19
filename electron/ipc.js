const { ipcMain, dialog, shell } = require('electron');
const path = require('path');
const { authenticateUser } = require('./master-db');
const {
  connectDatabase,
  nextPartyCode,
  nextPonForParty,
  verifyUniqueItemNumber,
  verifyUniquePON,
  findPartyById,
  getBalanceRows,
  getDashboardMetrics,
  createBackupRecord,
  restoreBackup,
} = require('./db');
const { getSession, setSession, clearSession } = require('./session');

function respondSuccess(data = null) {
  return { ok: true, data };
}

function respondError(error) {
  return { ok: false, error: error instanceof Error ? error.message : String(error) };
}

function ensureRequired(fields) {
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || String(value).trim() === '') {
      throw new Error(`${key} is required.`);
    }
  }
}

function requireSessionForSender(sender) {
  const session = getSession(sender.id);
  if (!session) throw new Error('Unauthorized. Please sign in again.');
  return session;
}

function getCompanyDb(sender) {
  const session = requireSessionForSender(sender);
  return { session, db: connectDatabase(session.companyDb) };
}

function registerIpcHandlers() {
  ipcMain.handle('auth:login', async (event, payload) => {
    try {
      ensureRequired({ username: payload.username, password: payload.password });
      const user = authenticateUser(payload.username, payload.password);
      setSession(event.sender.id, user);
      event.sender.once('destroyed', () => clearSession(event.sender.id));
      return respondSuccess(user);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('auth:session', async (event) => {
    try {
      return respondSuccess(getSession(event.sender.id));
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('auth:logout', async (event) => {
    try {
      clearSession(event.sender.id);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('settings:get', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(db.prepare('SELECT * FROM settings WHERE id = 1').get());
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('settings:update', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      db.prepare(`
        UPDATE settings
        SET app_name = ?, company_name = ?, theme_mode = ?, auto_backup_enabled = ?, auto_backup_folder = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = 1
      `).run(payload.appName, payload.companyName, payload.themeMode, payload.autoBackupEnabled ? 1 : 0, payload.autoBackupFolder || null);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('dashboard:get', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(getDashboardMetrics(db));
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('parties:list', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(db.prepare('SELECT * FROM parties ORDER BY created_at DESC').all());
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('parties:create', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      ensureRequired({ partyName: payload.partyName });
      const code = nextPartyCode(db, payload.partyName);
      db.prepare(`
        INSERT INTO parties (party_name, short_code, party_code, gst_number, phone_number, address, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        payload.partyName.trim(),
        code.split('-')[0],
        code,
        payload.gstNumber || null,
        payload.phoneNumber || null,
        payload.address || null,
        payload.notes || null,
      );
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('parties:update', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      ensureRequired({ id: payload.id, partyName: payload.partyName });
      const existing = findPartyById(db, payload.id);
      if (!existing) throw new Error('Party not found.');
      db.prepare(`
        UPDATE parties
        SET party_name = ?, gst_number = ?, phone_number = ?, address = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(payload.partyName.trim(), payload.gstNumber || null, payload.phoneNumber || null, payload.address || null, payload.notes || null, payload.id);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('parties:delete', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      db.prepare('DELETE FROM parties WHERE id = ?').run(payload.id);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('incoming:list', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(db.prepare(`
        SELECT i.*, p.party_name, p.party_code
        FROM incoming_tp i
        INNER JOIN parties p ON p.id = i.party_id
        ORDER BY i.entry_date DESC, i.created_at DESC
      `).all());
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('incoming:create', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      ensureRequired({ entryDate: payload.entryDate, partyId: payload.partyId, pon: payload.pon, itemNumber: payload.itemNumber, fabricQuality: payload.fabricQuality, tp: payload.tp });
      if (!verifyUniqueItemNumber(db, payload.itemNumber)) {
        throw new Error('Item number already exists.');
      }
      const normalizedPon = String(payload.pon || '').trim().toUpperCase();
      if (!verifyUniquePON(db, Number(payload.partyId), normalizedPon)) {
        throw new Error('PON already exists for this party.');
      }
      db.prepare(`
        INSERT INTO incoming_tp (entry_date, party_id, pon, item_number, fabric_quality, color, meter, tp, remarks)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(payload.entryDate, Number(payload.partyId), normalizedPon, payload.itemNumber.trim(), payload.fabricQuality.trim(), payload.color || null, Number(payload.meter || 0), Number(payload.tp || 0), payload.remarks || null);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('incoming:update', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      if (!verifyUniqueItemNumber(db, payload.itemNumber, payload.id)) {
        throw new Error('Item number already exists.');
      }
      const normalizedPon = String(payload.pon || '').trim().toUpperCase();
      if (!verifyUniquePON(db, Number(payload.partyId), normalizedPon, 'incoming', payload.id)) {
        throw new Error('PON already exists for this party.');
      }
      db.prepare(`
        UPDATE incoming_tp
        SET entry_date = ?, party_id = ?, pon = ?, item_number = ?, fabric_quality = ?, color = ?, meter = ?, tp = ?, remarks = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(payload.entryDate, payload.partyId, normalizedPon, payload.itemNumber.trim(), payload.fabricQuality.trim(), payload.color || null, Number(payload.meter || 0), Number(payload.tp || 0), payload.remarks || null, payload.id);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('incoming:delete', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      db.prepare('DELETE FROM incoming_tp WHERE id = ?').run(payload.id);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('outgoing:list', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(db.prepare(`
        SELECT o.*, p.party_name, p.party_code
        FROM outgoing_tp o
        INNER JOIN parties p ON p.id = o.party_id
        ORDER BY o.entry_date DESC, o.created_at DESC
      `).all());
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('outgoing:create', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      ensureRequired({ entryDate: payload.entryDate, partyId: payload.partyId, pon: payload.pon, itemNumber: payload.itemNumber, sendTp: payload.sendTp, skyChallanNumber: payload.skyChallanNumber });
      if (!verifyUniqueItemNumber(db, payload.itemNumber)) {
        throw new Error('Item number already exists.');
      }
      const normalizedPon = String(payload.pon || '').trim().toUpperCase();
      if (!verifyUniquePON(db, Number(payload.partyId), normalizedPon)) {
        throw new Error('PON already exists for this party.');
      }
      db.prepare(`
        INSERT INTO outgoing_tp (entry_date, party_id, pon, item_number, send_tp, delivery_details, sky_challan_number, remarks)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(payload.entryDate, Number(payload.partyId), normalizedPon, payload.itemNumber.trim(), Number(payload.sendTp || 0), payload.deliveryDetails || null, payload.skyChallanNumber.trim(), payload.remarks || null);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('outgoing:delete', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      db.prepare('DELETE FROM outgoing_tp WHERE id = ?').run(payload.id);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('balance:list', async (event, filters) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(getBalanceRows(db, filters || {}));
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('search:query', async (event, payload) => {
    try {
      const { db } = getCompanyDb(event.sender);
      const term = `%${String(payload.term || '').trim()}%`;
      const rows = db.prepare(`
        SELECT 'incoming' as type, i.entry_date, p.party_name, i.pon, i.item_number, i.fabric_quality as fabric, NULL as challan_number, i.tp as amount
        FROM incoming_tp i
        INNER JOIN parties p ON p.id = i.party_id
        WHERE i.item_number LIKE ? OR p.party_name LIKE ? OR i.pon LIKE ? OR i.fabric_quality LIKE ?
        UNION ALL
        SELECT 'outgoing' as type, o.entry_date, p.party_name, o.pon, o.item_number, NULL as fabric, o.sky_challan_number as challan_number, o.send_tp as amount
        FROM outgoing_tp o
        INNER JOIN parties p ON p.id = o.party_id
        WHERE o.item_number LIKE ? OR p.party_name LIKE ? OR o.pon LIKE ? OR o.sky_challan_number LIKE ?
        ORDER BY entry_date DESC
      `).all(term, term, term, term, term, term, term, term);
      return respondSuccess(rows);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('reports:summary', async (event, filters) => {
    try {
      const { db } = getCompanyDb(event.sender);
      const fromDate = filters?.fromDate || '1900-01-01';
      const toDate = filters?.toDate || '2999-12-31';
      const rows = db.prepare(`
        WITH incoming_totals AS (
          SELECT party_id, COALESCE(SUM(tp), 0) AS incoming_tp
          FROM incoming_tp
          WHERE date(entry_date) BETWEEN date(?) AND date(?)
          GROUP BY party_id
        ),
        outgoing_totals AS (
          SELECT party_id, COALESCE(SUM(send_tp), 0) AS outgoing_tp
          FROM outgoing_tp
          WHERE date(entry_date) BETWEEN date(?) AND date(?)
          GROUP BY party_id
        )
        SELECT
          p.party_name,
          COALESCE(i.incoming_tp, 0) AS incoming_tp,
          COALESCE(o.outgoing_tp, 0) AS outgoing_tp,
          COALESCE(i.incoming_tp, 0) - COALESCE(o.outgoing_tp, 0) AS balance_tp
        FROM parties p
        LEFT JOIN incoming_totals i ON i.party_id = p.id
        LEFT JOIN outgoing_totals o ON o.party_id = p.id
        ORDER BY p.party_name ASC
      `).all(fromDate, toDate, fromDate, toDate);
      return respondSuccess(rows);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('backups:list', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      return respondSuccess(db.prepare('SELECT * FROM backups ORDER BY created_at DESC').all());
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('backups:create', async (event) => {
    try {
      const { session } = getCompanyDb(event.sender);
      const record = createBackupRecord(session.companyDb, 'Manual backup from app');
      return respondSuccess(record);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('backups:restore', async (event, payload) => {
    try {
      const { session } = getCompanyDb(event.sender);
      restoreBackup(session.companyDb, payload.filePath);
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('backups:pickFile', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'SQLite Backup', extensions: ['sqlite', 'db', 'bak'] }]
    });
    if (result.canceled || result.filePaths.length === 0) return respondSuccess(null);
    return respondSuccess(result.filePaths[0]);
  });

  ipcMain.handle('backups:openFolder', async (event) => {
    try {
      const { db } = getCompanyDb(event.sender);
      const row = db.prepare('SELECT file_path FROM backups ORDER BY created_at DESC LIMIT 1').get();
      if (row?.file_path) {
        await shell.openPath(path.dirname(row.file_path));
      }
      return respondSuccess(true);
    } catch (error) {
      return respondError(error);
    }
  });

  ipcMain.handle('pon:next', async (event, partyId) => {
    try {
      const { db } = getCompanyDb(event.sender);
      const val = nextPonForParty(db, Number(partyId));
      return respondSuccess(val);
    } catch (err) {
      return respondError(err);
    }
  });
}

module.exports = { registerIpcHandlers };
