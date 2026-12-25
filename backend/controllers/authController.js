const crypto = require("crypto"), scrypt = require("util").promisify(crypto.scrypt);
const db = require("../database"), { HttpError, send, readJson } = require("../middleware/http"), { tokenHash, currentUser } = require("../middleware/auth");
const DAYS = 7, attempts = new Map();
const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
const cookie = (value, age) => ({ "Set-Cookie": `sid=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure}` });

async function credentials(req) {
  const body = await readJson(req);
  const username = String(body.username || "").trim().toLowerCase(), password = String(body.password || "");
  if (!/^[a-z0-9_]{3,20}$/.test(username) || password.length < 8 || password.length > 100)
    throw new HttpError(400, "Use a username of 3–20 letters, numbers or _ and a password of at least 8 characters.");
  return { username, password };
}
function startSession(res, userId, username) {
  const token = crypto.randomBytes(32).toString("hex");
  db.createSession(crypto.createHash("sha256").update(token).digest("hex"), userId, Date.now() + DAYS * 864e5);
  send(res, 200, { username }, cookie(token, DAYS * 86400));
}
module.exports = {
  async register(req, res) {
    const { username, password } = await credentials(req);
    const salt = crypto.randomBytes(16).toString("hex"), hash = (await scrypt(password, salt, 64)).toString("hex");
    if (db.userByName(username)) throw new HttpError(409, "That username is taken. Choose another.");
    startSession(res, db.createUser(username, salt, hash), username);
  },
  async login(req, res) {
    const { username, password } = await credentials(req);
    const key = `${req.socket.remoteAddress} ${username}`;
    let a = attempts.get(key);
    if (!a || a.until < Date.now()) attempts.set(key, a = { count: 0, until: Date.now() + 15 * 60000 });
    if (++a.count > 10) throw new HttpError(429, "Too many attempts. Wait 15 minutes.");
    const user = db.userByName(username);
    if (!user || !crypto.timingSafeEqual(await scrypt(password, user.salt, 64), Buffer.from(user.password_hash, "hex")))
      throw new HttpError(401, "Wrong username or password.");
    attempts.delete(key);
    startSession(res, user.id, username);
  },
  async logout(req, res) {
    await readJson(req);
    db.deleteSession(tokenHash(req));
    send(res, 200, {}, cookie("", 0));
  },
  me(req, res) { const user = currentUser(req); send(res, 200, { username: user?.username || null, role: user?.role || null }); }
};
