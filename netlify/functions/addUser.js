
const { writeFile, readJson, requireAdmin } = require("./_helper");

exports.handler = async (event) => {
  const unauth = requireAdmin(event);
  if (unauth) return unauth;

  const body = JSON.parse(event.body || "{}");
  const name = (body.name || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  if (!name || !email) return { statusCode: 400, body: JSON.stringify({ error: "name and email required" }) };

  const path = "data/users.json";
  const data = await readJson(path, []);
  data.push({ name, email });
  await writeFile(path, Buffer.from(JSON.stringify(data, null, 2)).toString("base64"), `Add user ${name} <${email}>`);
  return { statusCode: 200, body: JSON.stringify({ ok: true }) };
};
