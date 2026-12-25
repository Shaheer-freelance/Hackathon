// Entry point: node backend/server.js
const http = require("http"), fs = require("fs"), path = require("path");
const routes = [...require("./routes/auth"), ...require("./routes/reports")];
const { send } = require("./middleware/http"), { currentUser } = require("./middleware/auth");
const ROOT = path.join(__dirname, ".."), PORT = process.env.PORT || 3000;
const PUBLIC = /^\/((index|services|login)\.html|(css|js|section)\/[\w\/-]+\.(css|js|html))$/; // nothing in backend/ is served
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };

http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  try {
    const url = new URL(req.url, "http://localhost");
    const page = url.pathname === "/" ? "/index.html" : url.pathname;
    if (page.startsWith("/api/")) {
      for (const [method, pattern, handler] of routes) {
        const match = req.method === method && pattern.exec(page);
        if (match) return await handler(req, res, url, match[1]);
      }
      return send(res, 404, { error: "Not found" });
    }
    if (!PUBLIC.test(page)) return send(res, 404, { error: "Not found" });
    if (page.startsWith("/section/") && !currentUser(req)) {
      res.writeHead(302, { Location: `/login.html?next=${page.slice(1)}` });
      return res.end();
    }
    const file = await fs.promises.readFile(path.join(ROOT, page)).catch(() => null);
    if (!file) return send(res, 404, { error: "Not found" });
    res.writeHead(200, { "Content-Type": `${TYPES[path.extname(page)]}; charset=utf-8`, "Cache-Control": "no-store" });
    res.end(file);
  } catch (error) {
    if (!error.status) console.error(error);
    if (!res.headersSent) send(res, error.status || 500, { error: error.status ? error.message : "Something went wrong. Try again." });
  }
}).on("error", error => {
  if (error.code !== "EADDRINUSE") throw error;
  console.error(`Port ${PORT} is already in use. Karachi One may already be running: open http://localhost:${PORT}`);
  process.exit(1);
}).listen(PORT, process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1"), () => console.log(`Karachi One is running at http://localhost:${PORT}`));
