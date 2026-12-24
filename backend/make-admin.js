// Usage: node backend/make-admin.js <username>
const db = require("./database");
console.log(db.makeAdmin(String(process.argv[2] || "").toLowerCase()) ? "Done. That user is now an admin." : "No such user. Create the account first.");
