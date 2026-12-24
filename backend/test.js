// node backend/test.js
const assert = require("assert/strict"), { spawn, execFileSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "k1-")), env = { ...process.env, KARACHI_DB: path.join(dir, "t.db"), PORT: "3917" };
const base = "http://localhost:3917";
let server;
const start = () => new Promise(done => { server = spawn(process.execPath, [path.join(__dirname, "server.js")], { env }); server.stdout.once("data", done); });
const stop = () => new Promise(done => { server.once("exit", done); server.kill(); });
async function call(path, method = "GET", body, cookie = "") {
  const res = await fetch(base + path, { method, redirect: "manual", headers: { cookie, ...(method === "GET" ? {} : { "Content-Type": "application/json" }) }, body: method === "GET" ? undefined : JSON.stringify(body || {}) });
  return { status: res.status, data: await res.json().catch(() => null), cookie: res.headers.get("set-cookie")?.split(";")[0] };
}
(async () => {
  await start();
  const signup = async username => (await call("/api/register", "POST", { username, password: "password123" })).cookie;
  const ali = await signup("ali"), sara = await signup("sara");
  assert.ok(ali && sara);
  assert.equal((await call("/api/reports")).status, 401);
  assert.equal((await call("/section/water.html")).status, 302);
  assert.equal((await call("/backend/data/t.db")).status, 404);
  const types = { water: "Flooding", transport: "Bus delay", safety: "Fallen wire", waste: "Overflowing bin", energy: "Power outage", welfare: "Food support" };
  const report = (module, category) => ({ module, category, title: `${module} title`, description: "details", area: "Saddar", date: "2026-01-02", user_id: 2 });
  const ids = [];
  for (const [module, category] of Object.entries(types)) {
    const made = await call("/api/reports", "POST", report(module, category), ali);
    assert.equal(made.status, 201); assert.equal(made.data.owner, "ali"); ids.push(made.data.id);
    assert.equal((await call(`/api/reports?module=${module}`, "GET", null, ali)).data.length, 1);
  }
  const one = `/api/reports/${ids[0]}`;
  assert.equal((await call(one, "PATCH", { status: "Resolved", title: "new" }, ali)).data.status, "Resolved");
  assert.equal((await call("/api/reports?q=new&status=Resolved", "GET", null, ali)).data.length, 1);
  assert.equal((await call("/api/reports?q=%27%20OR%201%3D1--", "GET", null, ali)).data.length, 0);
  assert.equal((await call("/api/reports", "POST", report("water", "Nope"), ali)).status, 400);
  assert.equal((await call("/api/reports", "GET", null, sara)).data.length, 0);
  for (const method of ["GET", "PATCH", "DELETE"]) assert.equal((await call(one, method, { title: "x" }, sara)).status, 404);
  assert.equal((await call("/api/admin/reports", "GET", null, sara)).status, 403);
  await stop(); await start();
  assert.equal((await call("/api/me", "GET", null, ali)).data.username, "ali");
  assert.equal((await call("/api/reports", "GET", null, ali)).data.length, 6);
  execFileSync(process.execPath, [path.join(__dirname, "make-admin.js"), "sara"], { env, stdio: "ignore" });
  assert.equal((await call("/api/admin/reports", "GET", null, sara)).data.length, 6);
  assert.equal((await call("/api/admin/users", "GET", null, sara)).data[0].password_hash, undefined);
  assert.equal((await call(one, "DELETE", {}, ali)).status, 200);
  assert.equal((await call(one, "GET", null, ali)).status, 404);
  await call("/api/logout", "POST", {}, ali);
  assert.equal((await call("/api/reports", "GET", null, ali)).status, 401);
  assert.equal((await call("/api/login", "POST", { username: "ali", password: "wrongpass1" })).status, 401);
  assert.equal((await call("/api/login", "POST", { username: "ali", password: "password123" })).status, 200);
  const out = execFileSync(process.execPath, [path.join(__dirname, "reset-password.js"), "ali"], { env }).toString();
  const temp = /Temporary password: (\S+)/.exec(out)[1];
  assert.equal((await call("/api/login", "POST", { username: "ali", password: "password123" })).status, 401);
  assert.equal((await call("/api/login", "POST", { username: "ali", password: temp })).status, 200);
  console.log("All backend tests passed.");
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(async () => { await stop(); fs.rmSync(dir, { recursive: true, force: true }); });
