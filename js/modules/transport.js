
function renderTransport(container) {
  const stops = [...new Set(demoRoutes.flatMap(route => route.stops))].sort();
  container.innerHTML = `
    <div class="panel">
      <form id="journey-form" class="form-grid">
        <label class="field">Starting stop<select name="from" required>${makeOptions(stops)}</select></label>
        <label class="field">Destination<select name="to" required>${makeOptions(stops, stops[1])}</select></label>
        <div class="field full form-actions"><button class="button button-primary">Find sample route</button></div>
      </form>
      <div id="journey-result" aria-live="polite"></div>
    </div>
    <h2 class="section-subheading">Sample routes</h2>
    <div class="report-grid">${demoRoutes.map(route => `
      <article class="report-card"><span class="tag">ILLUSTRATIVE ROUTE</span><h3>${escapeHTML(route.name)}</h3>
      <ol class="route-stops">${route.stops.map(stop => `<li>${escapeHTML(stop)}</li>`).join("")}</ol></article>
    `).join("")}</div>
    <p class="note">These are fictional demonstration routes, not verified Karachi bus routes or live schedules. Check official operator information before travelling.</p>
  `;

  const form = container.querySelector("#journey-form");
  const result = container.querySelector("#journey-result");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const from = form.elements.from.value;
    const to = form.elements.to.value;
    if (from === to) {
      result.innerHTML = `<p class="empty-state">Choose two different stops.</p>`;
      return;
    }
    const direct = demoRoutes.find(route => route.stops.includes(from) && route.stops.includes(to));
    let message = direct
      ? `Take ${direct.name} from ${from} to ${to}.`
      : "No matching sample route found.";
    if (!direct) {
      outer: for (const first of demoRoutes.filter(route => route.stops.includes(from))) {
        for (const second of demoRoutes.filter(route => route.stops.includes(to))) {
          const interchange = first.stops.find(stop => second.stops.includes(stop));
          if (interchange) {
            message = `Take ${first.name} to ${interchange}, then ${second.name} to ${to}.`;
            break outer;
          }
        }
      }
    }
    result.innerHTML = `<p class="empty-state">${escapeHTML(message)}</p>`;
  });
}
