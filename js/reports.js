const STATUSES = ["Open", "In progress", "Resolved"];
const SERVICES = { water: "Paani Alert", transport: "Safar Saathi", safety: "Mehfooz", waste: "Saaf Karachi", energy: "Bijli Buddy", welfare: "Khidmat" };

function reportCard(r, editable = false) {
  return `<article class="report-card">
    <span class="tag">${escapeHTML(SERVICES[r.module])} · ${escapeHTML(r.category)}</span>
    <h3>${escapeHTML(r.title)}</h3><p>${escapeHTML(r.description)}</p>
    <p class="note">${escapeHTML(r.area)} · ${escapeHTML(r.date)} · by ${escapeHTML(r.owner)}<br>Updated ${new Date(r.updated_at).toLocaleString()}</p>
    ${editable ? `<label class="field">Status<select data-status="${r.id}">${makeOptions(STATUSES, r.status)}</select></label>
    <div class="page-actions"><button type="button" class="button button-secondary" data-edit="${r.id}">Edit</button><button type="button" class="button button-secondary" data-delete="${r.id}">Delete</button></div>`
      : `<span class="status ${statusClass(r.status)}">${escapeHTML(r.status)}</span>`}
  </article>`;
}

async function renderHome(stats, recent) {
  let reports;
  try { reports = await api("reports"); }
  catch { stats.innerHTML = ""; recent.innerHTML = `<p class="empty-state">Log in to see your reports.</p>`; return; }
  stats.innerHTML = [["Total reports", reports.length], ...STATUSES.map(s => [s, reports.filter(r => r.status === s).length])]
    .map(([label, value]) => `<div class="stat-card"><span class="stat-value">${value}</span><span class="stat-label">${label}</span></div>`).join("");
  recent.innerHTML = reports.slice(0, 3).map(r => reportCard(r)).join("") || `<p class="empty-state">No reports yet.</p>`;
}

// module = one service, or null for the tracker covering all of them.
function mountReportModule(container, module) {
  const select = (name, label, list) => `<label class="field">${label}<select name="${name}">${makeOptions(list)}</select></label>`;
  container.innerHTML = `
    <form class="panel form-grid report-form"${module ? "" : " hidden"}>
      ${select("category", "Problem type", reportTypes[module] || [])}${select("area", "Area", areas)}
      <label class="field">Date<input type="date" name="date" value="${todayISO()}" max="${todayISO()}" required></label>
      <label class="field">Short title<input name="title" maxlength="80" required></label>
      <label class="field full">Description<textarea name="description" maxlength="500" required placeholder="Add useful details and a nearby landmark."></textarea></label>
      <div class="field full form-actions"><button class="button button-primary">Save report</button><button type="button" class="button button-secondary" data-cancel hidden>Cancel edit</button></div>
    </form>
    <p class="form-message" role="status"></p>
    <form class="filter-row filters">
      <label class="field">Search<input name="q" type="search"></label>
      ${module ? "" : `<label class="field">Service<select name="module"><option value="">All</option>${Object.entries(SERVICES).map(([v, n]) => `<option value="${v}">${n}</option>`).join("")}</select></label>`}
      <label class="field">Status<select name="status"><option value="">All</option>${makeOptions(STATUSES)}</select></label>
      <label class="field">Area<select name="area"><option value="">All</option>${makeOptions(areas)}</select></label>
      <button type="button" class="button button-secondary" data-csv>Download CSV</button>
    </form>
    <div class="report-grid report-list"></div>
    <p class="note">Saved to your account. Reports are not sent to any government department.</p>`;

  const $in = s => container.querySelector(s), form = $in(".report-form"), filters = $in(".filters"), list = $in(".report-list"), message = $in(".form-message");
  let rows = [], editing = null, admin = false, request = 0;

  async function draw() {
    const mine = ++request;
    const query = new URLSearchParams(new FormData(filters));
    if (module) query.set("module", module);
    try {
      const data = await api(`${admin && !module ? "admin/reports" : "reports"}?${query}`);
      if (mine !== request) return;
      rows = data;
      list.innerHTML = rows.map(r => reportCard(r, true)).join("") || `<p class="empty-state">No matching reports.</p>`;
    } catch (error) { message.textContent = error.message; }
  }
  function stopEditing() {
    editing = null; form.reset(); $in("[data-cancel]").hidden = true; form.hidden = !module;
    if (module) form.elements.category.innerHTML = makeOptions(reportTypes[module]);
  }
  async function change(action, done) {
    try { await action(); message.textContent = done; await draw(); return true; }
    catch (error) { message.textContent = error.message; return false; }
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const button = event.submitter, values = Object.fromEntries(new FormData(form));
    button.disabled = true;
    if (await change(() => editing ? api(`reports/${editing.id}`, "PATCH", values) : api("reports", "POST", { ...values, module }), "Report saved.")) stopEditing();
    button.disabled = false;
  };
  $in("[data-cancel]").onclick = stopEditing;
  filters.oninput = draw;
  filters.onsubmit = event => event.preventDefault();
  list.onchange = event => { const id = event.target.dataset.status; if (id) change(() => api(`reports/${id}`, "PATCH", { status: event.target.value }), "Status updated."); };
  list.onclick = event => {
    const button = event.target, { edit, delete: remove } = button.dataset;
    if (edit) {
      editing = rows.find(r => r.id === Number(edit));
      form.elements.category.innerHTML = makeOptions(reportTypes[editing.module]);
      for (const name of ["category", "area", "date", "title", "description"]) form.elements[name].value = editing[name];
      form.hidden = false; $in("[data-cancel]").hidden = false; form.scrollIntoView();
    }
    if (remove) {
      if (!button.dataset.sure) { button.dataset.sure = 1; button.textContent = "Confirm delete"; return; }
      change(() => api(`reports/${remove}`, "DELETE"), "Report deleted.").then(() => { if (editing?.id === Number(remove)) stopEditing(); });
    }
  };
  $in("[data-csv]").onclick = () => {
    const cell = v => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
    const keys = ["module", "category", "title", "description", "area", "date", "status", "owner", "created_at", "updated_at"];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([[keys, ...rows.map(r => keys.map(k => r[k]))].map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    link.download = "karachi-one-reports.csv"; link.click();
  };
  api("me").then(me => { admin = me.role === "admin"; draw(); });
}
