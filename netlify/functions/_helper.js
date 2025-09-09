
const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const BRANCH = process.env.DEFAULT_BRANCH || "main";
const TOKEN = process.env.GITHUB_TOKEN;
const ADMIN_SECRET = process.env.ADMIN_SECRET;

const baseHeaders = {
  "Authorization": `Bearer ${TOKEN}`,
  "Accept": "application/vnd.github+json",
  "User-Agent": "netlify-ticketing-system"
};

function unauthorized() {
  return {
    statusCode: 401,
    body: JSON.stringify({ error: "Unauthorized" })
  };
}

function requireAdmin(event) {
  if (!ADMIN_SECRET) return null; // not enforced if not set
  const got = event.headers["x-admin-secret"];
  if (got !== ADMIN_SECRET) return unauthorized();
  return null;
}

async function getFileSha(path) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(path)}?ref=${BRANCH}`, {
    headers: baseHeaders
  });
  if (res.status === 200) {
    const js = await res.json();
    return js.sha;
  }
  return null;
}

async function writeFile(path, contentB64, message) {
  const sha = await getFileSha(path);
  const payload = {
    message,
    content: contentB64,
    branch: BRANCH
  };
  if (sha) payload.sha = sha;
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(path)}`, {
    method: "PUT",
    headers: Object.assign({}, baseHeaders, {"Content-Type": "application/json"}),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`GitHub write failed: ${res.status} ${t}`);
  }
  return res.json();
}

async function readJson(path, fallback) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${encodeURIComponent(path)}?ref=${BRANCH}`, {
    headers: baseHeaders
  });
  if (res.status === 200) {
    const js = await res.json();
    const buf = Buffer.from(js.content, js.encoding || "base64").toString("utf8");
    return JSON.parse(buf);
  }
  return fallback;
}

module.exports = { writeFile, readJson, requireAdmin };
