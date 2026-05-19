const path = require('path');
const { app } = require('electron');

const demoParties = [
  {
    name: 'Apex Textiles',
    gstNumber: '24ABCDE1234F1Z5',
    phoneNumber: '9876543210',
    address: 'Surat, Gujarat',
    notes: 'Primary warp supplier',
  },
  {
    name: 'Blue River Fabrics',
    gstNumber: '24BCDEF5678G1Z2',
    phoneNumber: '9898989898',
    address: 'Ahmedabad, Gujarat',
    notes: 'Knitted fabric partner',
  },
  {
    name: 'Loom & Line Traders',
    gstNumber: '24CDEFG9012H1Z3',
    phoneNumber: '9812345678',
    address: 'Rajkot, Gujarat',
    notes: 'Seasonal dye lot vendor',
  },
];

const demoIncoming = [
  {
    entryDate: '2026-05-01',
    partyName: 'Apex Textiles',
    pon: 'PON-1001',
    itemNumber: 'SC-DEMO-1001',
    fabricQuality: 'Premium Cotton',
    color: 'White',
    meter: 1200,
    tp: 180,
    remarks: 'Initial bulk receipt',
  },
  {
    entryDate: '2026-05-03',
    partyName: 'Blue River Fabrics',
    pon: 'PON-1002',
    itemNumber: 'SC-DEMO-1002',
    fabricQuality: 'Viscose Blend',
    color: 'Navy',
    meter: 860,
    tp: 142,
    remarks: 'Loom testing stock',
  },
  {
    entryDate: '2026-05-05',
    partyName: 'Loom & Line Traders',
    pon: 'PON-1003',
    itemNumber: 'SC-DEMO-1003',
    fabricQuality: 'Poly Cotton',
    color: 'Grey',
    meter: 640,
    tp: 96,
    remarks: 'Sample batch',
  },
];

const demoOutgoing = [
  {
    entryDate: '2026-05-08',
    partyName: 'Apex Textiles',
    pon: 'PON-1001',
    itemNumber: 'SC-DEMO-1001',
    sendTp: 60,
    deliveryDetails: 'Sent to finishing',
    skyChallanNumber: 'CH-DEMO-2001',
    remarks: 'Partial dispatch',
  },
  {
    entryDate: '2026-05-09',
    partyName: 'Blue River Fabrics',
    pon: 'PON-1002',
    itemNumber: 'SC-DEMO-1002',
    sendTp: 30,
    deliveryDetails: 'Sent for dye correction',
    skyChallanNumber: 'CH-DEMO-2002',
    remarks: 'Quality review move',
  },
];

async function main() {
  app.setName('sky-creation-stock-management-system');
  await app.whenReady();

  app.setPath('userData', path.join(app.getPath('appData'), 'sky-creation-stock-management-system'));

  const { connectDatabase, nextPartyCode } = require('./db');
  const db = connectDatabase('sky_creation.db');

  const insertParty = db.prepare(`
    INSERT OR IGNORE INTO parties (
      party_name, short_code, party_code, gst_number, phone_number, address, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const getPartyId = db.prepare('SELECT id FROM parties WHERE party_name = ?');
  const insertIncoming = db.prepare(`
    INSERT OR IGNORE INTO incoming_tp (
      entry_date, party_id, pon, item_number, fabric_quality, color, meter, tp, remarks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertOutgoing = db.prepare(`
    INSERT OR IGNORE INTO outgoing_tp (
      entry_date, party_id, pon, item_number, send_tp, delivery_details, sky_challan_number, remarks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    for (const party of demoParties) {
      const existing = getPartyId.get(party.name);
      if (!existing) {
        const code = nextPartyCode(db, party.name);
        insertParty.run(
          party.name,
          code.split('-')[0],
          code,
          party.gstNumber,
          party.phoneNumber,
          party.address,
          party.notes,
        );
      }
    }

    for (const row of demoIncoming) {
      const party = getPartyId.get(row.partyName);
      if (party) {
        insertIncoming.run(
          row.entryDate,
          party.id,
          row.pon,
          row.itemNumber,
          row.fabricQuality,
          row.color,
          row.meter,
          row.tp,
          row.remarks,
        );
      }
    }

    for (const row of demoOutgoing) {
      const party = getPartyId.get(row.partyName);
      if (party) {
        insertOutgoing.run(
          row.entryDate,
          party.id,
          row.pon,
          row.itemNumber,
          row.sendTp,
          row.deliveryDetails,
          row.skyChallanNumber,
          row.remarks,
        );
      }
    }
  })();

  const counts = {
    parties: db.prepare('SELECT COUNT(*) AS value FROM parties').get().value,
    incoming_tp: db.prepare('SELECT COUNT(*) AS value FROM incoming_tp').get().value,
    outgoing_tp: db.prepare('SELECT COUNT(*) AS value FROM outgoing_tp').get().value,
  };

  console.log('demo data seeded into', db.databaseName || 'current database', counts);
  app.exit(0);
}

main().catch((error) => {
  console.error('seed-demo-data failed:', error);
  app.exit(1);
});