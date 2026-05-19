# Renderer Database Notes

The SQLite database is owned by the Electron main process in `electron/`.
Renderer code should only call the bridge in `src/services/api.js`.
