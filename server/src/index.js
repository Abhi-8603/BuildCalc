const path = require("path");
const { createApp } = require("./app");

const PORT = process.env.PORT || 4000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, "..", "data.json");

createApp(DATA_FILE).listen(PORT, () => {
  console.log(`BuildCalc API running on http://localhost:${PORT}`);
});
