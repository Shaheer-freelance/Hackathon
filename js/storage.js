// All report data goes through the server API.
async function api(path, method = "GET", body) {
  const res = await fetch(`/api/${path}`, { method, headers: method === "GET" ? {} : { "Content-Type": "application/json" }, body: method === "GET" ? undefined : JSON.stringify(body || {}) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
