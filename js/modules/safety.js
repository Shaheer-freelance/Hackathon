
function renderSafety(container) {
  container.innerHTML = `
    <div class="report-grid">
      ${emergencyContacts.map(contact => `
        <article class="report-card"><span class="tag">EMERGENCY CONTACT</span>
          <h3>${escapeHTML(contact.name)}</h3>
          <a class="contact-number" href="tel:${encodeURIComponent(contact.number)}">${escapeHTML(contact.number)}</a>
        </article>
      `).join("")}
    </div>
    <p class="note">Verify current contact details with the relevant official service. This website does not dispatch emergency responders. In an emergency, call the appropriate service directly.</p>
    <h2 class="section-subheading">Public safety guidance</h2>
    <div class="panel"><ul>
      <li>Keep away from fallen electrical wires and report them to the relevant utility.</li>
      <li>Avoid walking or driving through floodwater when its depth or current is unknown.</li>
      <li>When contacting emergency services, give your location and a nearby landmark.</li>
    </ul></div>
    <h2 class="section-subheading">Report a public hazard</h2>
    <div id="safety-report"></div>
  `;
  mountReportModule(container.querySelector("#safety-report"), "safety");
}
