
const { readJson } = require("./_helper");

exports.handler = async () => {
  return { statusCode: 200, body: JSON.stringify({ note: "For brevity, listing tickets is not implemented here. Browse your repo /tickets folder." }) };
};
