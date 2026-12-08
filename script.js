// name, description, expiry date (YYYY-MM-DD), tablet colour, shape
const data = [
  ["Paracetamol", "Relieves fever and mild pain.", "2027-08-15", "#ffffff", "round"],
  ["Ibuprofen", "Reduces pain and swelling.", "2027-01-20", "#e8735a", "round"],
  ["Aspirin", "Used for pain, or for the heart on medical advice.", "2026-10-10", "#fff4d6", "round"],
  ["Cetirizine", "Eases allergy symptoms.", "2028-03-01", "#ffffff", "oval"],
  ["Loratadine", "Allergy relief for sneezing and itching.", "2027-02-14", "#f4f4f4", "round"],
  ["Amoxicillin", "Antibiotic. Prescription needed.", "2026-11-05", "#f2a0a0", "oval"],
  ["Azithromycin", "Antibiotic. Prescription needed.", "2027-09-30", "#f7c6d9", "oval"],
  ["Metformin", "Helps control blood sugar.", "2028-01-18", "#ffffff", "oval"],
  ["Amlodipine", "Treats high blood pressure.", "2027-06-25", "#fdfdfd", "round"],
  ["Atorvastatin", "Lowers cholesterol.", "2027-02-28", "#dcebff", "oval"],
  ["Omeprazole", "Reduces stomach acid.", "2026-09-12", "#c9a0dc", "oval"],
  ["Famotidine", "Relieves acidity and heartburn.", "2027-11-08", "#f6d58e", "round"],
  ["Domperidone", "Used for nausea on medical advice.", "2027-03-03", "#ffffff", "round"],
  ["Loperamide", "Controls diarrhoea.", "2028-05-22", "#b9e3c6", "oval"],
  ["Montelukast", "Helps prevent asthma symptoms.", "2027-07-17", "#f3c9a1", "round"],
  ["Losartan", "Treats high blood pressure.", "2026-12-30", "#cfe8a9", "oval"],
  ["Vitamin C", "Vitamin supplement.", "2027-12-12", "#ffb347", "round"],
  ["Vitamin D3", "Supports healthy bones.", "2028-02-09", "#ffe066", "round"],
  ["Folic Acid", "Supplement for folate.", "2026-08-01", "#ffe98a", "round"],
  ["Calcium", "Supports bones and teeth.", "2027-10-04", "#eeeeee", "oval"]
];

const donated = [];

// Draws a simple tablet picture (replace with your own photo path if you like)
function tabletImage(color, shape) {
  const rx = shape === "round" ? 38 : 65;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">
    <rect width="200" height="100" fill="#d8e8e7"/>
    <ellipse cx="100" cy="50" rx="${rx}" ry="34" fill="${color}" stroke="#667" stroke-width="2"/>
    <line x1="100" y1="22" x2="100" y2="78" stroke="#889" stroke-width="2"/>
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

// Returns "expired", "soon" (within 90 days) or "safe"
function getStatus(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = (new Date(date + "T00:00:00") - today) / (1000 * 60 * 60 * 24);
  if (days < 0) return "expired";
  if (days <= 90) return "soon";
  return "safe";
}

function showMedicines() {
  const text = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;
  const labels = { safe: "Safe", soon: "Expiring soon", expired: "Expired" };
  let html = "";
  let expired = 0;
  let soon = 0;

  for (let i = 0; i < data.length; i++) {
    const [name, description, expiry, color, shape] = data[i];
    const status = getStatus(expiry);
    const isDonated = donated.includes(name);

    if (status === "expired") expired++;
    if (status === "soon") soon++;

    if (!name.toLowerCase().includes(text)) continue;
    if (filter === "donated" && !isDonated) continue;
    if (filter !== "all" && filter !== "donated" && filter !== status) continue;

    let buttonText = "Donate";
    if (status === "expired") buttonText = "Cannot donate";
    if (isDonated) buttonText = "Undo donation";

    html += `
      <div class="card ${status}">
        <img src="${tabletImage(color, shape)}" alt="${name} tablet drawing">
        <h3>${name}</h3>
        <p>${description}</p>
        <p>Expiry: ${expiry}</p>
        <p><b>${labels[status]}</b></p>
        <button onclick="toggleDonate('${name}')" ${status === "expired" ? "disabled" : ""}>${buttonText}</button>
      </div>`;
  }

  document.getElementById("list").innerHTML = html || "<p>No medicines found.</p>";
  document.getElementById("summary").textContent =
    `Total: ${data.length} | Expired: ${expired} | Expiring soon: ${soon} | For donation: ${donated.length}`;
}

function toggleDonate(name) {
  const index = donated.indexOf(name);
  if (index === -1) donated.push(name);
  else donated.splice(index, 1);
  showMedicines();
}

document.getElementById("search").addEventListener("input", showMedicines);
document.getElementById("filter").addEventListener("change", showMedicines);
showMedicines();
