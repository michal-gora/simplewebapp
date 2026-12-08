const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");

assert.match(css, /\.idea-grid\s*\{[^}]*align-items:\s*stretch;/,
  "Grid rows must stretch cards to equal row height");
assert.match(css, /\.idea-card\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;/,
  "Cards must use a column flex layout");
assert.match(css, /\.card-actions\s*\{[^}]*margin-top:\s*auto;/,
  "Bottom action bars must consume remaining card height");
assert.match(css, /\.card-actions\s*\{[^}]*flex-shrink:\s*0;/,
  "Bottom action bars must not shrink");

console.log("PASS: card action bars use stretch and flex auto-bottom alignment");
