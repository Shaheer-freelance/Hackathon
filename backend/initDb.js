// Creates the tables. Runs on every server start; also: node backend/initDb.js
const fs = require("fs"), path = require("path");
module.exports = function initDb(db) {
  db.exec(`PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')), created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    module TEXT NOT NULL CHECK (module IN ('water','transport','safety','waste','energy','welfare')),
    category TEXT NOT NULL, title TEXT NOT NULL, description TEXT NOT NULL, area TEXT NOT NULL, date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','In progress','Resolved')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS reports_owner ON reports (user_id, module);`);
  // One-time import of accounts from the earlier flat file.
  const old = path.join(__dirname, "data", "users.json");
  if (fs.existsSync(old) && !db.prepare("SELECT 1 FROM users LIMIT 1").get()) {
    const add = db.prepare("INSERT OR IGNORE INTO users (username, salt, password_hash, created_at) VALUES (?, ?, ?, ?)");
    for (const u of JSON.parse(fs.readFileSync(old, "utf8"))) add.run(u.username, u.salt, u.hash, u.created);
  }
};
if (require.main === module) { require("./database"); console.log("Database is ready."); }
