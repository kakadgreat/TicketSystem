
const authBox = document.getElementById("auth");
const panels = document.getElementById("adminPanels");
const authStatus = document.getElementById("authStatus");
document.getElementById("unlock").addEventListener("click", async () => {
  const secret = document.getElementById("secret").value;
  const res = await fetch("/.netlify/functions/listLocations", {
    headers: { "x-admin-secret": secret }
  });
  if (res.status === 401) {
    authStatus.textContent = "Invalid admin secret.";
    authStatus.className = "text-sm text-rose-600";
    return;
  }
  sessionStorage.setItem("ADMIN_SECRET", secret);
  authBox.classList.add("hidden");
  panels.classList.remove("hidden");
  loadAll();
});

async function authedFetch(url, options={}) {
  const secret = sessionStorage.getItem("ADMIN_SECRET") || "";
  options.headers = Object.assign({}, options.headers || {}, { "x-admin-secret": secret });
  const res = await fetch(url, options);
  if (res.status === 401) {
    alert("Admin secret invalid or missing.");
    return Promise.reject(new Error("Unauthorized"));
  }
  return res;
}

async function loadAll() {
  // locations
  const locs = await authedFetch("/.netlify/functions/listLocations").then(r=>r.json());
  const ul = document.getElementById("locationsList");
  ul.innerHTML = "";
  locs.forEach(l => {
    const li = document.createElement("li");
    li.textContent = l.name;
    ul.appendChild(li);
  });
  // users
  const users = await authedFetch("/.netlify/functions/listUsers").then(r=>r.json());
  const uu = document.getElementById("usersList");
  uu.innerHTML = "";
  users.forEach(u => {
    const li = document.createElement("li");
    li.textContent = `${u.name} — ${u.email}`;
    uu.appendChild(li);
  });
}

document.getElementById("locationForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = new FormData(e.target).get("name");
  await authedFetch("/.netlify/functions/addLocation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name })
  });
  e.target.reset();
  loadAll();
});

document.getElementById("userForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  await authedFetch("/.netlify/functions/addUser", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: fd.get("name"), email: fd.get("email") })
  });
  e.target.reset();
  loadAll();
});
