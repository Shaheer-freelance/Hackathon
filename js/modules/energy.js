
function renderEnergy(container) {
  container.innerHTML = `
    <div class="panel">
      <form id="energy-form" class="form-grid">
        <label class="field">Appliance name<input name="name" maxlength="40" required placeholder="Fan"></label>
        <label class="field">Power in watts<input name="watts" type="number" min="1" max="20000" required placeholder="75"></label>
        <label class="field">Hours used per day<input name="hours" type="number" min="0.1" max="24" step="0.1" required placeholder="8"></label>
        <label class="field">Quantity<input name="quantity" type="number" min="1" max="100" value="1" required></label>
        <div class="field full form-actions"><button class="button button-primary">Add appliance</button><button class="button button-secondary" type="button" id="clear-appliances">Clear</button></div>
      </form>
    </div>
    <h2 class="section-subheading">Your estimated usage</h2>
    <div id="energy-results" class="data-list" aria-live="polite"><p class="empty-state">Add an appliance to calculate estimated usage.</p></div>
    <p class="note">Calculation: watts × hours × quantity ÷ 1000 = kWh per day. This estimates energy consumption, not your electricity bill or tariff.</p>
  `;

  const form = container.querySelector("#energy-form");
  const results = container.querySelector("#energy-results");
  const items = [];

  function draw() {
    if (!items.length) {
      results.innerHTML = `<p class="empty-state">Add an appliance to calculate estimated usage.</p>`;
      return;
    }
    const total = items.reduce((sum, item) => sum + item.kwh, 0);
    results.innerHTML = `
      ${items.map((item, index) => `<article class="report-card">
        <strong>${escapeHTML(item.name)}</strong>
        <span>${item.kwh.toFixed(3)} kWh/day</span>
        <button class="button button-secondary" type="button" data-remove="${index}">Remove</button>
      </article>`).join("")}
      <div class="panel"><span class="calc-total">${total.toFixed(2)} kWh/day</span>
      <p>Estimated 30-day usage: <strong>${(total * 30).toFixed(1)} kWh</strong></p></div>
    `;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const watts = Number(data.get("watts"));
    const hours = Number(data.get("hours"));
    const quantity = Number(data.get("quantity"));
    if (![watts, hours, quantity].every(Number.isFinite) || watts <= 0 || hours <= 0 || hours > 24 || quantity < 1) return;
    items.push({ name: data.get("name").trim(), kwh: watts * hours * quantity / 1000 });
    form.reset();
    draw();
  });

  results.addEventListener("click", event => {
    const index = event.target.dataset.remove;
    if (index === undefined) return;
    items.splice(Number(index), 1);
    draw();
  });
  container.querySelector("#clear-appliances").addEventListener("click", () => {
    items.length = 0;
    draw();
  });
}
