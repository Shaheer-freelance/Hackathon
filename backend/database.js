// The only file that contains queries. Replace it to move to Supabase PostgreSQL.
const fs = require("fs"), path = require("path");
let DatabaseSync;
try { ({ DatabaseSync } = require("node:sqlite")); }
catch { console.error("Node.js 22.13 or newer is required. Install the current LTS from nodejs.org."); process.exit(1); }
const file = process.env.KARACHI_DB || path.join(__dirname, "data", "karachi.db");
fs.mkdirSync(path.dirname(file), { recursive: true });
const db = new DatabaseSync(file);
require("./initDb")(db);

const all = (sql, ...p) => db.prepare(sql).all(...p), get = (sql, ...p) => db.prepare(sql).get(...p), run = (sql, ...p) => db.prepare(sql).run(...p);
const now = () => new Date().toISOString();
const REPORT = "SELECT r.*, u.username AS owner FROM reports r JOIN users u ON u.id = r.user_id";

module.exports = {
  userByName: name => get("SELECT * FROM users WHERE username = ?", name),
  createUser: (name, salt, hash) => Number(run("INSERT INTO users (username, salt, password_hash, created_at) VALUES (?, ?, ?, ?)", name, salt, hash, now()).lastInsertRowid),
  listUsers: () => all("SELECT id, username, role, created_at FROM users ORDER BY id"),
  makeAdmin: name => Number(run("UPDATE users SET role = 'admin' WHERE username = ?", name).changes),
  resetPassword: (userId, salt, hash) => { run("UPDATE users SET salt = ?, password_hash = ? WHERE id = ?", salt, hash, userId); run("DELETE FROM sessions WHERE user_id = ?", userId); },
  createSession: (tokenHash, userId, expires) => { run("DELETE FROM sessions WHERE expires_at < ?", Date.now()); run("INSERT INTO sessions VALUES (?, ?, ?)", tokenHash, userId, expires); },
  sessionUser: tokenHash => get("SELECT u.id, u.username, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?", tokenHash, Date.now()),
  deleteSession: tokenHash => run("DELETE FROM sessions WHERE token_hash = ?", tokenHash),
  listReports({ userId, module, status, area, q }) {
    const where = [], params = [];
    for (const [column, value] of [["r.user_id", userId], ["r.module", module], ["r.status", status], ["r.area", area]])
      if (value) { where.push(`${column} = ?`); params.push(value); }
    if (q) { where.push("(r.title || ' ' || r.description || ' ' || r.category) LIKE ? ESCAPE '\\'"); params.push(`%${q.replace(/[\\%_]/g, "\\$&")}%`); }
    return all(`${REPORT}${where.length ? ` WHERE ${where.join(" AND ")}` : ""} ORDER BY r.id DESC LIMIT 500`, ...params);
  },
  report: id => get(`${REPORT} WHERE r.id = ?`, id),
  createReport: (userId, r) => Number(run("INSERT INTO reports (user_id, module, category, title, description, area, date, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?)",
    userId, r.module, r.category, r.title, r.description, r.area, r.date, now(), now()).lastInsertRowid),
  updateReport: (id, r) => run("UPDATE reports SET category = ?, title = ?, description = ?, area = ?, date = ?, status = ?, updated_at = ? WHERE id = ?",
    r.category, r.title, r.description, r.area, r.date, r.status, now(), id),
  deleteReport: id => run("DELETE FROM reports WHERE id = ?", id)
};
