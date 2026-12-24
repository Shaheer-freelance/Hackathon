// Approximate area centres. The map is an OpenStreetMap embed: no key or library needed.
const AREA_POINTS = { "Saddar": [24.860, 67.020], "Clifton": [24.814, 67.030], "Gulshan-e-Iqbal": [24.918, 67.097], "Korangi": [24.830, 67.131], "Lyari": [24.871, 66.995], "Malir": [24.893, 67.203], "North Nazimabad": [24.942, 67.035], "Orangi": [24.950, 66.990] };

function mountMap(el) {
  el.innerHTML = `<h2 class="section-subheading">Map and location</h2><div class="panel">
    <div class="filter-row"><label class="field">Area (approximate centre)<select>${makeOptions(Object.keys(AREA_POINTS))}</select></label>
    <button class="button button-primary" type="button" data-me>Use my location</button></div>
    <p class="note" role="status"></p><iframe class="map" title="Map of the selected location" loading="lazy"></iframe>
    <div class="page-actions"><a class="button button-secondary" target="_blank" rel="noopener">Open in Google Maps</a><button class="button button-secondary" type="button" data-copy>Copy location link</button></div></div>`;
  const q = s => el.querySelector(s), note = q("[role=status]");
  let link = "";
  function show([lat, lon], label) {
    q("iframe").src = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - .02},${lat - .012},${lon + .02},${lat + .012}&marker=${lat},${lon}`;
    link = q("a").href = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
    note.textContent = label;
  }
  q("select").onchange = e => show(AREA_POINTS[e.target.value], `Showing ${e.target.value}. The map needs internet.`);
  q("[data-me]").onclick = () => {
    if (!navigator.geolocation) return note.textContent = "Location is not supported here. Choose an area instead.";
    note.textContent = "Finding your location…";
    navigator.geolocation.getCurrentPosition(
      p => show([p.coords.latitude, p.coords.longitude], `Your location, accurate to about ${Math.round(p.coords.accuracy)} m.`),
      () => note.textContent = "Could not get your location. Allow location access or choose an area.");
  };
  q("[data-copy]").onclick = () => navigator.clipboard.writeText(link).then(
    () => note.textContent = "Location link copied. Paste it into your report or message.",
    () => note.textContent = `Copy this link: ${link}`);
  q("select").onchange({ target: q("select") });
}
