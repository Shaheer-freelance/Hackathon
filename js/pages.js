// Starts the service page named in <body data-service>, then adds its extra tool.
const $ = s => document.querySelector(s);
const store = (key, value) => { try { if (value === undefined) return JSON.parse(localStorage.getItem(key)) || []; localStorage.setItem(key, JSON.stringify(value)); } catch { return []; } };
const num = (name, label, value, step = 1) => `<label class="field">${label}<input name="${name}" type="number" min="${step}" step="${step}" value="${value}" required></label>`;

function calculator(title, fields, answer) {
  $("#extra").innerHTML = `<h2 class="section-subheading">${title}</h2><form class="panel form-grid">${fields}<div class="field full form-actions"><button class="button button-primary">Calculate</button><strong role="status"></strong></div></form>`;
  $("#extra form").onsubmit = e => { e.preventDefault(); $("#extra [role=status]").textContent = answer(Object.fromEntries(new FormData(e.target))); };
}
function checklist(title, items, key) {
  const done = store(key);
  $("#extra").innerHTML = `<h2 class="section-subheading">${title}</h2><div class="panel">${items.map((t, i) => `<label class="check"><input type="checkbox" value="${i}"${done.includes(String(i)) ? " checked" : ""}> ${t}</label>`).join("")}</div>`;
  $("#extra").onchange = () => store(key, [...document.querySelectorAll("#extra input:checked")].map(x => x.value));
}

const pages = {
  water() { renderWater($("#tool"));
    calculator("How long will your tank last?", num("tank", "Water in tank (litres)", 1000) + num("people", "People at home", 5) + num("use", "Litres per person per day (adjust)", 100),
      v => `About ${(v.tank / (v.people * v.use)).toFixed(1)} days at this rate.`); },
  transport() { renderTransport($("#tool"));
    $("#extra").innerHTML = `<h2 class="section-subheading">Saved trips</h2><div class="panel"><button class="button button-secondary" type="button">Save the selected trip</button><ul></ul></div>`;
    const draw = () => $("#extra ul").innerHTML = store("k1-trips").map(t => `<li>${escapeHTML(t)}</li>`).join("") || "<li>No saved trips yet.</li>";
    $("#extra button").onclick = () => { const f = $("#journey-form"), t = `${f.elements.from.value} to ${f.elements.to.value}`; store("k1-trips", [...new Set([t, ...store("k1-trips")])].slice(0, 5)); draw(); };
    draw(); },
  safety() { renderSafety($("#tool"));
    checklist("Family emergency checklist", ["Emergency numbers saved in every phone", "Meeting point agreed with family", "Torch and first aid kit ready", "Important documents kept together"], "k1-safety"); },
  waste() { renderWaste($("#tool"));
    const guide = { "Food scraps": "Wet waste: keep separate and covered.", "Paper and cardboard": "Dry recyclable: keep clean and flat.", "Plastic bottles": "Dry recyclable: empty and rinse.", "Glass": "Recyclable: wrap broken pieces.", "Batteries": "Hazardous: keep out of household bins.", "Old medicines": "Hazardous: ask a pharmacy about disposal." };
    $("#extra").innerHTML = `<h2 class="section-subheading">Sorting guide</h2><div class="panel"><label class="field">What are you throwing away?<select>${makeOptions(Object.keys(guide))}</select></label><p role="status"></p></div>`;
    const s = $("#extra select"); s.onchange = () => $("#extra [role=status]").textContent = guide[s.value]; s.onchange(); },
  energy() { renderEnergy($("#tool"));
    calculator("Monthly cost estimate", num("units", "Units (kWh) per month", 200, .1) + num("rate", "Rate per unit from your bill (Rs)", "", .01),
      v => `About Rs ${Math.round(v.units * v.rate).toLocaleString()} before taxes and other charges.`); },
  welfare() { renderWelfare($("#tool"));
    checklist("Before you apply (requirements vary)", ["CNIC or B-Form copies", "Proof of address", "Medical or school papers, if relevant", "Contact number where you can be reached"], "k1-welfare"); },
  reports() { mountReportModule($("#tool"), null); },
  heat() { checklist("Hot day checklist", ["Drinking water kept with me", "Outdoor work moved away from midday", "Light, loose clothes ready", "Checked on elderly neighbours and children"], "k1-heat"); },
  helplines() {},
  map() {}
};
pages[document.body.dataset.service]();
if ($("#map")) mountMap($("#map"));

// Checked 25 Dec 2026. Recheck before real use.
const HELP = {
  water: ["Karachi Water and Sewerage Corporation", "1334", "Shortages, leaks, sewerage and open manholes.", "https://www.kwsc.gos.pk/faqs"],
  waste: ["Sindh Solid Waste Management Board", "1128", "Garbage and cleaning complaints.", "https://www.dawn.com/news/1915777"],
  energy: ["K-Electric", "118", "Sparking or broken wires and power complaints.", "https://ke.com.pk/?p=6503"]
};
const service = document.body.dataset.service;
const lines = service === "helplines" ? Object.values(HELP) : HELP[service] ? [HELP[service]] : [];
if (lines.length) document.querySelector("main > p").insertAdjacentHTML("afterend", `<div class="report-grid helplines">${lines.map(([name, number, about, source]) =>
  `<article class="report-card"><span class="tag">Official helpline</span><h3>${name}</h3><a class="contact-number" href="tel:${number}">${number}</a><p>${about}</p><a href="${source}" target="_blank" rel="noopener">Source</a></article>`).join("")}</div>`);

// These three had no report form of their own.
if (["transport", "energy", "welfare"].includes(service)) {
  $("#extra").insertAdjacentHTML("afterend", `<h2 class="section-subheading">Report a problem</h2><div id="reports"></div>`);
  mountReportModule($("#reports"), service);
}
