const sessionsBySenderId = new Map();

function setSession(senderId, session) {
  sessionsBySenderId.set(senderId, {
    ...session,
    loggedInAt: new Date().toISOString(),
  });
}

function getSession(senderId) {
  return sessionsBySenderId.get(senderId) || null;
}

function clearSession(senderId) {
  sessionsBySenderId.delete(senderId);
}

module.exports = {
  setSession,
  getSession,
  clearSession,
};
