const c = require("../controllers/reportController");
const one = /^\/api\/reports\/(\d+)$/;
module.exports = [
  ["GET", /^\/api\/reports$/, c.list], ["POST", /^\/api\/reports$/, c.create],
  ["GET", one, c.read], ["PATCH", one, c.update], ["DELETE", one, c.remove],
  ["GET", /^\/api\/admin\/reports$/, c.adminReports], ["GET", /^\/api\/admin\/users$/, c.adminUsers]
];
