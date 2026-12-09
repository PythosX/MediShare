const KEY = "medishelf-data";
const $ = (id) => document.getElementById(id);

let data = { medicines: [], centre: "" };
try {
  data = JSON.parse(localStorage.getItem(KEY)) || data;
} catch (e) { /* storage unavailable: keep data in memory */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
}

// 20 predefined sample medicines: [name, quantity, months until expiry, pack]
// A negative number means the medicine has already expired.
const SAMPLES = [
  ["Paracetamol 500 mg", 20, 18, "sealed"],
  ["Ibuprofen 400 mg", 10, 14, "sealed"],
  ["Cetirizine 10 mg", 10, 2, "sealed"],
  ["Amoxicillin 500 mg", 15, -3, "opened"],
  ["Azithromycin 500 mg", 3, 11, "sealed"],
  ["Metformin 500 mg", 30, 20, "sealed"],
  ["Amlodipine 5 mg", 30, 16, "sealed"],
  ["Atorvastatin 10 mg", 15, 9, "sealed"],
  ["Losartan 50 mg", 14, 1, "opened"],
  ["Pantoprazole 40 mg", 15, 7, "sealed"],
  ["Omeprazole 20 mg", 10, -1, "sealed"],
  ["ORS sachets", 6, 22, "sealed"],
  ["Zinc 20 mg", 14, 12, "sealed"],
  ["Vitamin C 500 mg", 20, 2, "opened"],
  ["Vitamin D3 60000 IU", 4, 15, "sealed"],
  ["Calcium with Vitamin D3", 15, 10, "sealed"],
  ["Iron and folic acid", 30, 8, "sealed"],
  ["Domperidone 10 mg", 10, -6, "opened"],
  ["Cough syrup 100 ml", 1, 1, "opened"],
  ["Antiseptic cream 20 g", 1, 13, "sealed"]
];

function monthFromNow(offset) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

// Add the samples once only, keeping anything the user has already saved
if (!data.seeded) {
  data.medicines.push(...SAMPLES.map(([name, qty, months, pack], i) =>
    ({ id: i + 1, name, qty, expiry: monthFromNow(months), pack, donate: false })));
  data.seeded = true;
  save();
}

// A medicine labelled with a month is treated as valid until that month ends
function daysLeft(expiry) {
  const [year, month] = expiry.split("-").map(Number);
  const end = new Date(year, month, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((end - today) / 86400000);
}

function status(med) {
  const days = daysLeft(med.expiry);
  if (days < 0) return "expired";
  return days <= 90 ? "soon" : "good";
}

const canDonate = (med) => med.pack === "sealed" && status(med) === "good";

function describe(med) {
  const days = daysLeft(med.expiry);
  const when = days < 0 ? `expired ${-days} days ago` : `${days} days left`;
  return `Qty ${med.qty}, ${med.pack}, expiry ${med.expiry}, ${when}`;
}

function button(text, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn plain";
  b.textContent = text;
  b.addEventListener("click", onClick);
  return b;
}

function row(med, buttons) {
  const li = document.createElement("li");
  li.className = `item ${status(med)}`;
  const info = document.createElement("div");
  const title = document.createElement("strong");
  const detail = document.createElement("small");
  title.textContent = med.name;
  detail.textContent = describe(med);
  info.append(title, detail);
  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(...buttons);
  li.append(info, actions);
  return li;
}

function empty(text) {
  const li = document.createElement("li");
  li.className = "empty";
  li.textContent = text;
  return li;
}

function setDonate(med, value, text) {
  med.donate = value;
  $("message").textContent = text;
  save();
  render();
}

function render() {
  const query = $("search").value.trim().toLowerCase();
  const filter = $("filter").value;
  const sorted = [...data.medicines].sort((a, b) => a.expiry.localeCompare(b.expiry));

  const shown = sorted.filter((m) =>
    m.name.toLowerCase().includes(query) && (filter === "all" || status(m) === filter));

  $("list").replaceChildren(...shown.map((med) => {
    const buttons = [];
    if (canDonate(med) && !med.donate) {
      buttons.push(button("List for donation", () => setDonate(med, true, `${med.name} listed for donation.`)));
    }
    buttons.push(button("Remove", () => {
      if (!confirm(`Remove ${med.name} from your shelf?`)) return;
      data.medicines = data.medicines.filter((m) => m.id !== med.id);
      save();
      render();
    }));
    return row(med, buttons);
  }));
  if (!shown.length) {
    $("list").append(empty(data.medicines.length ? "No medicines match your search." : "Your shelf is empty. Add your first medicine above."));
  }

  const donations = sorted.filter((m) => m.donate && canDonate(m));
  $("donationList").replaceChildren(...donations.map((med) =>
    row(med, [button("Take off list", () => setDonate(med, false, `${med.name} taken off the donation list.`))])));
  if (!donations.length) {
    $("donationList").append(empty("Nothing listed yet. Use “List for donation” on a sealed medicine."));
  }

  const count = (s) => data.medicines.filter((m) => status(m) === s).length;
  $("countGood").textContent = count("good");
  $("countSoon").textContent = count("soon");
  $("countExpired").textContent = count("expired");
  $("countDonated").textContent = donations.length;
}

$("addForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("name").value.trim();
  const expiry = $("expiry").value;
  if (!name || !/^\d{4}-(0[1-9]|1[0-2])$/.test(expiry)) {
    $("message").textContent = "Enter a name and an expiry month as YYYY-MM.";
    return;
  }
  data.medicines.push({ id: Date.now(), name, expiry, qty: Number($("qty").value), pack: $("pack").value, donate: false });
  save();
  event.target.reset();
  $("message").textContent = `${name} added to your shelf.`;
  render();
});

$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);
$("centre").value = data.centre;
$("centre").addEventListener("input", (e) => { data.centre = e.target.value; save(); });

render();
