# Karachi One

## Setup
1. Install Node.js 22.13 or newer. There are no packages to install.
2. Start: `node backend/server.js`, or double-click `start.bat` on Windows. Open http://localhost:3000.
3. The database `backend/data/karachi.db` and its tables are created automatically (or run `node backend/initDb.js`). Back up the whole `backend/data` folder with the server stopped.
4. Admin: create an account on the site, then run `node backend/make-admin.js <username>`.
5. Forgotten password: run `node backend/reset-password.js <username>`. It prints a temporary password and logs that user out. If login is blocked after many tries, restart the server.
6. Tests: `node backend/test.js` (uses a temporary database).

Windows may block downloaded scripts: right-click the zip, Properties, Unblock, then extract.

## Database
- `users`: id, username, salt, password_hash (scrypt), role, created_at
- `sessions`: token_hash, user_id, expires_at
- `reports`: id, user_id, module, category, title, description, area, date, status, created_at, updated_at

## API
- `POST /api/register`, `/api/login`, `/api/logout`; `GET /api/me`
- `GET|POST /api/reports` (filters: module, status, area, q)
- `GET|PATCH|DELETE /api/reports/:id` (owner or admin)
- `GET /api/admin/reports`, `/api/admin/users` (admin)

## Moving to Supabase
Rewrite `backend/database.js` with a PostgreSQL client and make its callers `await`. The pages only use the API.

## Limits
Listens only on your PC unless `NODE_ENV=production`. Online hosting: start command `npm start`, set `NODE_ENV=production`, set `KARACHI_DB` to a file on a persistent disk, and use HTTPS. Password reset is done by whoever runs the server. Saved trips and checklists stay in the browser. Problem types are listed in both `js/data.js` and the report controller.

## GitHub Pages
Upload the files with `index.html` at the top of the repository. On `*.github.io`, `js/static-api.js` runs a browser-only demo: no shared accounts, admin view or password reset.
