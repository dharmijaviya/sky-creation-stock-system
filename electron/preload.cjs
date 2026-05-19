const { contextBridge, ipcRenderer } = require('electron');

async function invoke(channel, payload) {
  return ipcRenderer.invoke(channel, payload);
}

const apiBridge = {
  authLogin: (payload) => invoke('auth:login', payload),
  authSession: () => invoke('auth:session'),
  authLogout: () => invoke('auth:logout'),
  getSettings: () => invoke('settings:get'),
  updateSettings: (payload) => invoke('settings:update', payload),
  getDashboard: () => invoke('dashboard:get'),
  listParties: () => invoke('parties:list'),
  createParty: (payload) => invoke('parties:create', payload),
  updateParty: (payload) => invoke('parties:update', payload),
  deleteParty: (payload) => invoke('parties:delete', payload),
  listIncoming: () => invoke('incoming:list'),
  createIncoming: (payload) => invoke('incoming:create', payload),
  updateIncoming: (payload) => invoke('incoming:update', payload),
  deleteIncoming: (payload) => invoke('incoming:delete', payload),
  listOutgoing: () => invoke('outgoing:list'),
  createOutgoing: (payload) => invoke('outgoing:create', payload),
  deleteOutgoing: (payload) => invoke('outgoing:delete', payload),
  nextPON: (partyId) => invoke('pon:next', partyId),
  getBalance: (payload) => invoke('balance:list', payload),
  searchStock: (payload) => invoke('search:query', payload),
  getReportsSummary: (payload) => invoke('reports:summary', payload),
  listBackups: () => invoke('backups:list'),
  createBackup: () => invoke('backups:create'),
  restoreBackup: (payload) => invoke('backups:restore', payload),
  pickBackupFile: () => invoke('backups:pickFile'),
  openBackupFolder: () => invoke('backups:openFolder')
};

contextBridge.exposeInMainWorld('api', apiBridge);

// Debug helper: log that preload ran and what methods were exposed.
try {
  const exposed = Object.keys(apiBridge);
  console.log('preload: exposed api methods ->', exposed);
} catch (err) {
  console.log('preload: error while logging exposed methods', err);
}
