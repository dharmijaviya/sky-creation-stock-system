# Sky Creation Stock Management System

Offline-first desktop stock management app for a Surat-based textile company.

## Stack

- Electron JS
- React JS with Vite
- Tailwind CSS
- shadcn-style reusable UI primitives
- better-sqlite3
- Lucide React icons

## Architecture

- `electron/` contains the main process, preload bridge, schema, and SQLite helpers.
- `src/layouts/` holds the desktop shell and navigation frame.
- `src/pages/` contains the business screens: dashboard, parties, incoming TP, send TP, balance, search, reports, backups, and settings.
- `src/components/ui/` contains reusable shadcn-style inputs, buttons, tables, dialogs, badges, and toast UI.
- `src/components/app/` contains app-specific cards, headers, and data tables.
- `src/services/` wraps the Electron API bridge.
- `src/exports/` contains Excel and PDF export helpers.

## Offline Data Model

- SQLite is stored in the Electron `userData` folder at `sky-creation-stock/stock-management.sqlite`.
- Tables cover `users`, `parties`, `incoming_tp`, `outgoing_tp`, `backups`, and `settings`.
- Party codes are auto-generated from the first and last letters of the company name.
- Item numbers are checked for uniqueness before incoming or outgoing records are saved.
- Balance is calculated as incoming TP minus outgoing TP and can go negative.

## Scripts

- `npm run dev` starts Vite and Electron for local development.
- `npm run build` builds the renderer bundle.
- `npm run start` launches Electron against the built app.

## Default Admin Login

- Username: `admin`
- Password: `admin123`

## Notes

- The app is designed to be simple for non-technical textile staff.
- Reports can be exported to Excel or PDF from the reports screen.
- Backups are stored locally and can be restored from the desktop app.

## Multi-Company Architecture

- This application now uses a professional multi-company architecture:
	- A `master.db` (managed by `electron/master-db.js`) stores user accounts and company mappings.
	- Each company has its own SQLite file (e.g. `sky_creation.db`, `world_fashion.db`) stored under the Electron `userData` path in the `companies/` folder.
	- User sessions are bound to a single company; IPC handlers validate the session and run queries against that company's database only. One company cannot access another company's data.

## Seeded Users (demo)

- The master DB is seeded on first run with two demo admin accounts:
	- `skyadmin` / `sky123`  — Sky Creation (company DB: `sky_creation.db`)
	- `worldadmin` / `world123` — World Fashion (company DB: `world_fashion.db`)

## Seeding & Running

1. Seed the master and company demo data (creates master DB and per-company DBs):

```bash
npm run seed:demo
```

2. Development (starts Vite and Electron):

```bash
npm run dev
```

3. Build and run the packaged app:

```bash
npm run build
npm run start
```

## Database Paths

- Master DB: stored at the Electron `userData` path (see `electron/storage.js` — `getMasterDatabasePath()`).
- Company DBs: stored in `userData/companies/` managed by `electron/storage.js`.

## Security Notes

- Passwords are hashed (SHA-256) in `electron/master-db.js` before storage. Change seeded passwords after first login.
- Because sessions are stored in-memory in the main process, closing the app ends all sessions.
- For production consider adding encrypted persistent storage and stronger password policies.

## Committing

- After verifying locally, commit and push changes as usual:

```bash
git add -A
git commit -m "chore: update README with multi-company and seed instructions"
git push origin main
```
