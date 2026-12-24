
function renderWaste(container) {
  container.innerHTML = `
    <div class="panel">
      <p>Report garbage dumping or overflowing bins and track the status of your reports.</p>
      <p class="note">Submitting here does not notify SSWMB or a municipal authority.</p>
    </div>
    <h2 class="section-subheading">Submit a waste report</h2>
    <div id="waste-report"></div>
  `;
  mountReportModule(container.querySelector("#waste-report"), "waste");
}
