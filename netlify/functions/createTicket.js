
const { writeFile } = require("./_helper");

const ALLOWED = new Set(["image/jpeg","image/jpg","image/png","image/bmp","image/jiff","application/pdf","video/3gpp","video/mp4","video/x-m4v","video/mpeg","video/quicktime","video/webm"]);

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const required = ["title","property","description","requester","category"];
    for (const r of required) {
      if (!body[r]) return { statusCode: 400, body: JSON.stringify({ error: `${r} is required` }) };
    }
    const slug = body.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");
    const id = `${Date.now()}_${slug || "ticket"}`;

    // Save files
    const files = Array.isArray(body.files) ? body.files : [];
    const savedFiles = [];
    for (const f of files) {
      const type = f.contentType || "application/octet-stream";
      if (!ALLOWED.has(type)) continue; // silently drop unsupported
      if ((f.base64?.length || 0) > 0) {
        const path = `uploads/${id}/${f.name}`;
        await writeFile(path, f.base64, `Upload ${f.name} for ticket ${id}`);
        savedFiles.push({ name: f.name, path, contentType: type });
      }
    }

    const ticket = {
      id,
      createdAt: new Date().toISOString(),
      title: body.title,
      property: body.property,
      unit: body.unit || "",
      category: body.category,
      description: body.description,
      requester: body.requester,
      notifyTenant: !!body.notifyTenant,
      urgent: !!body.urgent,
      files: savedFiles
    };

    const ticketPath = `tickets/${id}.json`;
    await writeFile(ticketPath, Buffer.from(JSON.stringify(ticket, null, 2)).toString("base64"), `Create ticket ${id}`);

    return { statusCode: 200, body: JSON.stringify({ ok: true, id, path: ticketPath }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};
