const db = require("../database"), { HttpError, send, readJson } = require("../middleware/http"), { requireUser, requireAdmin } = require("../middleware/auth");
// Keep in step with reportTypes and areas in js/data.js.
const TYPES = {
  water: ["Water leakage", "Water shortage", "Flooding"],
  transport: ["Bus delay", "Damaged bus stop", "Road blockage"],
  safety: ["Open manhole", "Fallen wire", "Damaged road", "Other hazard"],
  waste: ["Garbage dumping", "Overflowing bin"],
  energy: ["Power outage", "Billing problem", "Unsafe wiring"],
  welfare: ["Food support", "Medical help", "Education support"]
};
const AREAS = ["Clifton", "Gulshan-e-Iqbal", "Korangi", "Lyari", "Malir", "North Nazimabad", "Orangi", "Saddar"];
const STATUSES = ["Open", "In progress", "Resolved"];

function validate(r) {
  const text = (value, max, name) => {
    if (typeof value !== "string" || !value.trim() || value.trim().length > max) throw new HttpError(400, `Enter a ${name} of up to ${max} characters.`);
    return value.trim();
  };
  if (!Object.hasOwn(TYPES, r.module) || !TYPES[r.module].includes(r.category)) throw new HttpError(400, "Choose a valid service and problem type.");
  if (!AREAS.includes(r.area)) throw new HttpError(400, "Choose a valid area.");
  if (!STATUSES.includes(r.status)) throw new HttpError(400, "Choose a valid status.");
  const time = Date.parse(`${r.date}T00:00:00Z`);
  if (!/^\d{4}-\d\d-\d\d$/.test(r.date) || !time || new Date(time).toISOString().slice(0, 10) !== r.date || time > Date.now() + 864e5) throw new HttpError(400, "Enter a valid date that is not in the future.");
  return { ...r, title: text(r.title, 80, "title"), description: text(r.description, 500, "description") };
}
// Someone else's report answers 404, so its existence is not revealed.
function owned(user, id) {
  const report = db.report(Number(id));
  if (!report || (report.user_id !== user.id && user.role !== "admin")) throw new HttpError(404, "Report not found.");
  return report;
}
const filters = url => Object.fromEntries(["module", "status", "area", "q"].map(k => [k, url.searchParams.get(k) || ""]));

module.exports = {
  list(req, res, url) { const user = requireUser(req); send(res, 200, db.listReports({ ...filters(url), userId: user.id })); },
  read(req, res, url, id) { send(res, 200, owned(requireUser(req), id)); },
  async create(req, res) {
    const user = requireUser(req), body = await readJson(req);
    send(res, 201, db.report(db.createReport(user.id, validate({ ...body, status: "Open" }))));
  },
  async update(req, res, url, id) {
    const user = requireUser(req), body = await readJson(req), old = owned(user, id);
    const next = { ...old };
    for (const k of ["category", "title", "description", "area", "date", "status"]) if (k in body) next[k] = body[k];
    db.updateReport(old.id, validate(next));
    send(res, 200, db.report(old.id));
  },
  async remove(req, res, url, id) {
    const user = requireUser(req); await readJson(req);
    db.deleteReport(owned(user, id).id);
    send(res, 200, {});
  },
  adminReports(req, res, url) { requireAdmin(req); send(res, 200, db.listReports(filters(url))); },
  adminUsers(req, res) { requireAdmin(req); send(res, 200, db.listUsers()); }
};
