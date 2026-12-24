// Usage: node backend/reset-password.js <username>
const crypto = require("crypto"), db = require("./database");
const user = db.userByName(String(process.argv[2] || "").toLowerCase());
if (!user) console.log("No such user.");
else {
  const password = crypto.randomBytes(9).toString("base64url"), salt = crypto.randomBytes(16).toString("hex");
  db.resetPassword(user.id, salt, crypto.scryptSync(password, salt, 64).toString("hex"));
  console.log(`Temporary password: ${password}`);
}
