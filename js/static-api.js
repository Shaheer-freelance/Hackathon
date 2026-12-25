// GitHub Pages cannot run the server, so on *.github.io this answers /api/ in the browser.
// Demo only: data stays in this browser and is not secure. Does nothing anywhere else.
if (location.hostname.endsWith(".github.io")) (() => {
  const realFetch = window.fetch.bind(window);
  const load = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) ?? empty; } catch { return empty; } };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const reply = (data, status = 200) => new Response(JSON.stringify(data), { status });
  const fail = (error, status = 400) => reply({ error }, status);
  const hash = async text => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, "0")).join("");

  async function handle(url, method, body) {
    const path = url.pathname.slice(5), users = load("k1-demo-users", {}), me = load("k1-demo-session", null);
    if (path === "me") return reply({ username: me, role: me ? "user" : null });
    if (path === "logout") { save("k1-demo-session", null); return reply({}); }
    if (path === "register" || path === "login") {
      const name = String(body.username || "").trim().toLowerCase(), password = String(body.password || "");
      if (!/^[a-z0-9_]{3,20}$/.test(name) || password.length < 8) return fail("Use a username of 3–20 letters, numbers or _ and a password of at least 8 characters.");
      const known = Object.hasOwn(users, name);
      if (path === "register") {
        if (known) return fail("That username is taken. Choose another.", 409);
        users[name] = await hash(`${name}:${password}`); save("k1-demo-users", users);
      } else if (!known || users[name] !== await hash(`${name}:${password}`)) return fail("Wrong username or password. Online demo accounts work only in the browser that created them.", 401);
      save("k1-demo-session", name); return reply({ username: name });
    }
    if (!me) return fail("Log in first.", 401);
    const all = load("k1-demo-reports", []), id = Number(path.split("/")[1]), now = new Date().toISOString();
    if (path === "reports" && method === "GET") {
      const q = (url.searchParams.get("q") || "").toLowerCase();
      return reply(all.filter(r => r.owner === me && ["module", "status", "area"].every(k => !url.searchParams.get(k) || r[k] === url.searchParams.get(k))
        && `${r.title} ${r.description} ${r.category}`.toLowerCase().includes(q)));
    }
    const old = all.find(r => r.id === id && r.owner === me);
    if (path !== "reports" && !old) return fail("Report not found.", 404);
    if (method === "DELETE") { save("k1-demo-reports", all.filter(r => r !== old)); return reply({}); }
    const next = { ...(old || { created_at: now }), ...body, updated_at: now };
    Object.assign(next, old ? { id: old.id, owner: me } : { id: Date.now(), owner: me, status: "Open" });
    if (!String(next.title || "").trim() || !String(next.description || "").trim() || !next.date) return fail("Fill in the title, description and date.");
    save("k1-demo-reports", old ? all.map(r => r === old ? next : r) : [next, ...all]);
    return reply(next, old ? 200 : 201);
  }

  window.fetch = async (input, options = {}) => {
    const url = new URL(input, location.href);
    if (!url.pathname.startsWith("/api/")) return realFetch(input, options);
    try { return await handle(url, options.method || "GET", JSON.parse(options.body || "{}")); }
    catch { return fail("This browser could not save the data. Allow site storage and try again.", 500); }
  };
  document.body.insertAdjacentHTML("afterbegin", `<p class="note" style="text-align:center;padding:8px">Online demo: accounts and reports are saved only in this browser. Do not use a real password.</p>`);
})();
