
const { readJson } = require("./_helper");

exports.handler = async (event) => {
  const data = await readJson("data/users.json", []);
  // Admin gate if header present
  const got = event.headers["x-admin-secret"];
  if (got !== undefined) {
    const ADMIN_SECRET = process.env.ADMIN_SECRET;
    if (!ADMIN_SECRET || got !== ADMIN_SECRET) {
      return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) };
    }
  }
  return { statusCode: 200, body: JSON.stringify(data) };
};
