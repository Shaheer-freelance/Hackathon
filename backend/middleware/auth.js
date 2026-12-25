const crypto = require("crypto"), db = require("../database"), { HttpError } = require("./http");
const tokenHash = req => {
  const token = /(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie || "")?.[1];
  return token ? crypto.createHash("sha256").update(token).digest("hex") : "";
};
const currentUser = req => db.sessionUser(tokenHash(req));
function requireUser(req) {
  const user = currentUser(req);
  if (!user) throw new HttpError(401, "Log in first.");
  return user;
}
function requireAdmin(req) {
  const user = requireUser(req);
  if (user.role !== "admin") throw new HttpError(403, "Admins only.");
  return user;
}
module.exports = { tokenHash, currentUser, requireUser, requireAdmin };
