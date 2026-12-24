// Demo content only. Verify service details and routes before any real-world use.
const services = [
  { id: "sec1", name: "Paani Alert", description: "Water shortages, leakage and flooding.", icon: '<svg viewBox="0 0 24 24"><path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/></svg>', track: "water" },
  { id: "sec2", name: "Safar Saathi", description: "Smart transportation and journey planning.", icon: '<svg viewBox="0 0 24 24"><path d="M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14h.1M16 14h.1"/></svg>', track: "transport" },
  { id: "sec3", name: "Mehfooz", description: "Public safety and hazard reporting.", icon: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6z"/></svg>', track: "safety" },
  { id: "sec4", name: "Saaf Karachi", description: "Waste management and cleaner communities.", icon: '<svg viewBox="0 0 24 24"><path d="M7 19H5l-2-3 3-5M11 19h8l2-3-2-3M8 8l3-5h2l4 7M10 17l-2 2 2 2M4 11h3v3M14 10h3V7"/></svg>', track: "waste" },
  { id: "sec5", name: "Bijli Buddy", description: "Electricity management and energy efficiency.", icon: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>', track: "energy" },
  { id: "sec6", name: "Khidmat", description: "Community welfare and essential support.", icon: '<svg viewBox="0 0 24 24"><path d="M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z"/></svg>', track: "welfare" }
];

const areas = ["Clifton", "Gulshan-e-Iqbal", "Korangi", "Lyari", "Malir", "North Nazimabad", "Orangi", "Saddar"];

const reportTypes = {
  transport: ["Bus delay", "Damaged bus stop", "Road blockage"],
  energy: ["Power outage", "Billing problem", "Unsafe wiring"],
  welfare: ["Food support", "Medical help", "Education support"],
  water: ["Water leakage", "Water shortage", "Flooding"],
  safety: ["Open manhole", "Fallen wire", "Damaged road", "Other hazard"],
  waste: ["Garbage dumping", "Overflowing bin"]
};

const sampleReports = [
  { id: "sample-1", track: "water", category: "Water leakage", title: "Pipe leakage near market", description: "Sample report: water collecting on the road.", area: "Saddar", date: "2026-12-23", status: "Open", demo: true },
  { id: "sample-2", track: "waste", category: "Overflowing bin", title: "Bin overflowing near school", description: "Sample report for demonstration.", area: "Gulshan-e-Iqbal", date: "2026-12-22", status: "In progress", demo: true },
  { id: "sample-3", track: "safety", category: "Open manhole", title: "Uncovered manhole on side street", description: "Sample report: location requires inspection.", area: "North Nazimabad", date: "2026-12-20", status: "Resolved", demo: true }
];

const demoRoutes = [
  { name: "Demo Route A", stops: ["Orangi", "North Nazimabad", "Gulshan-e-Iqbal"] },
  { name: "Demo Route B", stops: ["North Nazimabad", "Saddar", "Clifton"] },
  { name: "Demo Route C", stops: ["Malir", "Korangi", "Saddar", "Lyari"] }
];

const emergencyContacts = [
  { name: "Police", number: "15" },
  { name: "Rescue 1122", number: "1122" },
  { name: "Fire brigade", number: "16" },
  { name: "Edhi ambulance", number: "115" },
  { name: "Chhipa ambulance", number: "1020" }
];

const organizations = [
  { name: "Edhi Foundation", category: "Emergency", description: "Ambulance and shelter services", url: "https://edhi.org" },
  { name: "Chhipa Welfare", category: "Emergency", description: "Ambulance and welfare services", url: "https://chhipa.org" },
  { name: "Saylani Welfare", category: "Food", description: "Food and community assistance", url: "https://www.saylaniwelfare.com" },
  { name: "Alkhidmat Foundation", category: "Food", description: "Relief and community programmes", url: "https://alkhidmat.org" },
  { name: "Indus Hospital", category: "Health", description: "Healthcare network", url: "https://indushospital.org.pk" },
  { name: "SIUT", category: "Health", description: "Kidney and transplant care", url: "https://siut.org" },
  { name: "The Citizens Foundation", category: "Education", description: "Schools for underserved children", url: "https://www.tcf.org.pk" }
];

const emergencyDisclaimer = "Contact details are provided as a convenience. Verify current numbers with the relevant official service.";
