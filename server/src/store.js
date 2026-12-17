// Minimal JSON-file storage for saved estimates.
const fs = require("fs");

function readAll(file) {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeAll(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = { readAll, writeAll };
