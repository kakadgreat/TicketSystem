
const { readJson, requireAdmin } = require("./_helper");

exports.handler = async (event) => {
  // listing is public for the ticket form; admin secret only enforced if ADMIN_SECRET is set for admin.html unlock check
  const data = await readJson("data/locations.json", []);
  // If header present and wrong, respond 401 (admin page gate)
  const got = event.headers["x-admin-secret"];
  if (got !== undefined) {
    const ADMIN_SECRET = process.env.ADMIN_SECRET;
    if (!ADMIN_SECRET || got !== ADMIN_SECRET) {
      return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) };
    }
  }
  return { statusCode: 200, body: JSON.stringify(data) };
};
