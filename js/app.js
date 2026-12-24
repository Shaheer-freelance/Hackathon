// Home page: your report summary. Old #sec links go to their new pages.
const OLD = { "#sec1": "water", "#sec2": "transport", "#sec3": "safety", "#sec4": "waste", "#sec5": "energy", "#sec6": "welfare" };
if (OLD[location.hash]) location.replace(`section/${OLD[location.hash]}.html`);
renderHome(document.querySelector("#stats"), document.querySelector("#recent"));
