const api = typeof window !== 'undefined' ? window.api : undefined;

function unavailable(method) {
  throw new Error(`IPC method "${method}" is not available on window.api. Ensure you're running inside Electron with the preload bridge (start with npm run dev).`);
}

async function call(method, payload) {
  if (!api || typeof api[method] !== 'function') {
    unavailable(method);
  }
  const response = await api[method](payload);
  if (!response?.ok) {
    throw new Error(response?.error || 'Request failed.');
  }
  return response.data;
}

export const stockApi = {
  login: (payload) => call('authLogin', payload),
  getSession: () => call('authSession'),
  logout: () => call('authLogout'),
  getSettings: () => call('getSettings'),
  updateSettings: (payload) => call('updateSettings', payload),
  getDashboard: () => call('getDashboard'),
  listParties: () => call('listParties'),
  createParty: (payload) => call('createParty', payload),
  updateParty: (payload) => call('updateParty', payload),
  deleteParty: (payload) => call('deleteParty', payload),
  listIncoming: () => call('listIncoming'),
  createIncoming: (payload) => call('createIncoming', payload),
  updateIncoming: (payload) => call('updateIncoming', payload),
  deleteIncoming: (payload) => call('deleteIncoming', payload),
  listOutgoing: () => call('listOutgoing'),
  createOutgoing: (payload) => call('createOutgoing', payload),
  deleteOutgoing: (payload) => call('deleteOutgoing', payload),
  nextPon: (partyId) => call('nextPON', partyId),
  getBalance: (payload) => call('getBalance', payload),
  searchStock: (payload) => call('searchStock', payload),
  getReportsSummary: (payload) => call('getReportsSummary', payload),
  listBackups: () => call('listBackups'),
  createBackup: () => call('createBackup'),
  restoreBackup: (payload) => call('restoreBackup', payload),
  pickBackupFile: () => call('pickBackupFile'),
  openBackupFolder: () => call('openBackupFolder')
};
