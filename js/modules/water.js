
function renderWater(container) {
  container.innerHTML = `
    <div class="panel">
      <p>Report a water-related issue in your area and follow your own reports.</p>
      <p class="note">Reports are your own demo records, not verified water supply measurements or official utility complaints.</p>
    </div>
    <h2 class="section-subheading">Submit a water report</h2>
    <div id="water-report"></div>
  `;
  mountReportModule(container.querySelector("#water-report"), "water");
}
