const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS parties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  party_name TEXT NOT NULL UNIQUE,
  short_code TEXT NOT NULL,
  party_code TEXT NOT NULL UNIQUE,
  gst_number TEXT,
  phone_number TEXT,
  address TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (length(party_name) > 0),
  CHECK (length(short_code) > 0),
  CHECK (length(party_code) > 0)
);

CREATE INDEX IF NOT EXISTS idx_parties_short_code ON parties(short_code);
CREATE INDEX IF NOT EXISTS idx_parties_party_code ON parties(party_code);

CREATE TABLE IF NOT EXISTS incoming_tp (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entry_date TEXT NOT NULL,
  party_id INTEGER NOT NULL,
  pon TEXT NOT NULL,
  item_number TEXT NOT NULL UNIQUE,
  fabric_quality TEXT NOT NULL,
  color TEXT,
  meter REAL NOT NULL DEFAULT 0,
  tp REAL NOT NULL DEFAULT 0,
  remarks TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CHECK (tp >= 0),
  CHECK (meter >= 0)
);

CREATE INDEX IF NOT EXISTS idx_incoming_party_date ON incoming_tp(party_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_incoming_item_number ON incoming_tp(item_number);
CREATE INDEX IF NOT EXISTS idx_incoming_pon ON incoming_tp(pon);

CREATE TABLE IF NOT EXISTS outgoing_tp (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entry_date TEXT NOT NULL,
  party_id INTEGER NOT NULL,
  pon TEXT NOT NULL,
  item_number TEXT NOT NULL,
  send_tp REAL NOT NULL DEFAULT 0,
  delivery_details TEXT,
  sky_challan_number TEXT NOT NULL UNIQUE,
  remarks TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CHECK (send_tp >= 0)
);

CREATE INDEX IF NOT EXISTS idx_outgoing_party_date ON outgoing_tp(party_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_outgoing_item_number ON outgoing_tp(item_number);
CREATE INDEX IF NOT EXISTS idx_outgoing_challan ON outgoing_tp(sky_challan_number);

CREATE TABLE IF NOT EXISTS backups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_name TEXT NOT NULL UNIQUE,
  file_path TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  app_name TEXT NOT NULL DEFAULT 'Sky Creation Stock Management System',
  company_name TEXT NOT NULL DEFAULT 'Sky Creation',
  theme_mode TEXT NOT NULL DEFAULT 'light',
  auto_backup_enabled INTEGER NOT NULL DEFAULT 1,
  auto_backup_folder TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO settings (id) VALUES (1);
`;

module.exports = { SCHEMA };
