
function renderWelfare(container) {
  const categories = ["All", ...new Set(organizations.map(org => org.category))];
  container.innerHTML = `
    <div class="panel filter-row">
      <label class="field">Search organizations<input id="welfare-search" type="search" placeholder="Search name or service"></label>
      <label class="field">Type of assistance<select id="welfare-category">${makeOptions(categories)}</select></label>
    </div>
    <div id="welfare-results" class="report-grid" aria-live="polite"></div>
    <p class="note">Listings are examples for demonstration. Confirm eligibility, availability and application requirements directly with each organization. Karachi One does not process welfare applications.</p>
  `;

  const search = container.querySelector("#welfare-search");
  const category = container.querySelector("#welfare-category");
  const results = container.querySelector("#welfare-results");

  function draw() {
    const term = search.value.trim().toLowerCase();
    const matches = organizations.filter(org =>
      (category.value === "All" || org.category === category.value) &&
      `${org.name} ${org.category} ${org.description}`.toLowerCase().includes(term)
    );
    results.innerHTML = matches.length ? matches.map(org => `
      <article class="report-card"><span class="tag">${escapeHTML(org.category)}</span>
        <h3>${escapeHTML(org.name)}</h3><p>${escapeHTML(org.description)}</p>
        <a href="${escapeHTML(org.url)}" target="_blank" rel="noopener noreferrer">Visit official website ↗</a>
      </article>
    `).join("") : `<p class="empty-state">No matches. Try another search or select All.</p>`;
  }

  search.addEventListener("input", draw);
  category.addEventListener("change", draw);
  draw();
}
