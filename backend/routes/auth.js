const c = require("../controllers/authController");
module.exports = [
  ["POST", /^\/api\/register$/, c.register], ["POST", /^\/api\/login$/, c.login],
  ["POST", /^\/api\/logout$/, c.logout], ["GET", /^\/api\/me$/, c.me]
];
