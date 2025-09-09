
const CAT = [
  { key: "ac", label: "A/C", icon: "🌀" },
  { key: "appliance", label: "Appliance", icon: "📷" },
  { key: "electrical", label: "Electrical", icon: "💡" },
  { key: "heat", label: "Heat", icon: "🔥" },
  { key: "kitchen", label: "Kitchen", icon: "🍳" },
  { key: "plumbing", label: "Plumbing", icon: "🔧" },
  { key: "other", label: "Other", icon: "⋯" },
];

const grid = document.getElementById("categoryGrid");
const requester = document.getElementById("requester");
const property = document.getElementById("property");
const statusEl = document.getElementById("status");
const fileInput = document.getElementById("fileInput");
const browseLink = document.getElementById("browseLink");
const dropzone = document.getElementById("dropzone");
const fileList = document.getElementById("fileList");

browseLink.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
  fileList.innerHTML = "";
  for (const f of fileInput.files) {
    const li = document.createElement("li");
    li.textContent = `${f.name} (${Math.round(f.size/1024)} KB)`;
    fileList.appendChild(li);
  }
});

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("border-indigo-500");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("border-indigo-500"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("border-indigo-500");
  fileInput.files = e.dataTransfer.files;
  fileInput.dispatchEvent(new Event("change"));
});

// Build category grid
let selectedCategory = null;
CAT.forEach((c) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "rounded-2xl border py-4 flex flex-col items-center gap-2 hover:border-indigo-500";
  btn.innerHTML = `<div class="text-2xl">${c.icon}</div><div class="text-sm">${c.label}</div>`;
  btn.addEventListener("click", () => {
    selectedCategory = c.key;
    for (const b of grid.children) b.classList.remove("ring-2", "ring-indigo-500");
    btn.classList.add("ring-2", "ring-indigo-500");
  });
  grid.appendChild(btn);
});

async function loadOptions() {
  const [locs, users] = await Promise.all([
    fetch("/.netlify/functions/listLocations").then((r) => r.json()),
    fetch("/.netlify/functions/listUsers").then((r) => r.json()),
  ]);
  property.innerHTML = '<option value="">Select Property</option>';
  locs.forEach((l) => {
    const o = document.createElement("option");
    o.value = l.id; o.textContent = l.name;
    property.appendChild(o);
  });
  requester.innerHTML = '<option value="">Select requester</option>';
  users.forEach((u) => {
    const o = document.createElement("option");
    o.value = u.email; o.textContent = `${u.name} (${u.email})`;
    requester.appendChild(o);
  });
}
loadOptions();

document.getElementById("ticketForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "Submitting…";

  if (!selectedCategory) {
    statusEl.textContent = "Choose a category.";
    statusEl.className = "text-sm text-rose-600";
    return;
  }

  const data = Object.fromEntries(new FormData(e.target));
  data.category = selectedCategory;
  data.notifyTenant = !!data.notifyTenant;
  data.urgent = !!data.urgent;

  // read files as base64
  const files = [];
  for (const f of fileInput.files) {
    if (f.size > 20 * 1024 * 1024) {
      statusEl.textContent = `File too large: ${f.name}`;
      statusEl.className = "text-sm text-rose-600";
      return;
    }
    const b64 = await f.arrayBuffer().then((buf) => btoa(String.fromCharCode(...new Uint8Array(buf))));
    files.push({ name: f.name, contentType: f.type, base64: b64 });
  }
  data.files = files;

  const res = await fetch("/.netlify/functions/createTicket", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!res.ok) {
    statusEl.textContent = out.error || "Failed to submit ticket.";
    statusEl.className = "text-sm text-rose-600";
  } else {
    statusEl.textContent = "Ticket created!";
    statusEl.className = "text-sm text-green-700";
    e.target.reset();
    fileList.innerHTML = "";
    selectedCategory = null;
    for (const b of grid.children) b.classList.remove("ring-2", "ring-indigo-500");
  }
});
