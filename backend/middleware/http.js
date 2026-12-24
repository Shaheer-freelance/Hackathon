class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(body));
}
// Writes must be JSON, which other sites cannot send here without permission (CSRF defence).
async function readJson(req) {
  if (req.headers["content-type"] !== "application/json") throw new HttpError(415, "Send JSON.");
  const chunks = []; let size = 0;
  for await (const chunk of req) { if ((size += chunk.length) > 10000) throw new HttpError(413, "Too much data."); chunks.push(chunk); }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString() || "{}"); } catch { throw new HttpError(400, "Invalid JSON."); }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "Invalid data.");
  return body;
}
module.exports = { HttpError, send, readJson };
