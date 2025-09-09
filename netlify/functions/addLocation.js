
const { writeFile, readJson, requireAdmin } = require("./_helper");

exports.handler = async (event) => {
  const unauth = requireAdmin(event);
  if (unauth) return unauth;

  const body = JSON.parse(event.body || "{}");
  const name = (body.name || "").trim();
  if (!name) return { statusCode: 400, body: JSON.stringify({ error: "name required" }) };

  const path = "data/locations.json";
  const data = await readJson(path, []);
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
  data.push({ id, name });
  await writeFile(path, Buffer.from(JSON.stringify(data, null, 2)).toString("base64"), `Add location ${name}`);
  return { statusCode: 200, body: JSON.stringify({ ok: true, id }) };
};
