const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

assert.match(html, /id="ideaContent"/, "Combined idea content field is present");
assert.doesNotMatch(html, /id="ideaTitle"|id="ideaDescription"/,
  "Separate title and description fields are removed");
assert.match(js, /function migrateIdea/,
  "localStorage migration function is present");
assert.match(js, /idea\.title[\s\S]*idea\.description/,
  "Migration preserves legacy title and description");
assert.match(js, /\[title, description\]\.filter\(Boolean\)\.join\("\\n\\n"\)/,
  "Legacy fields are combined safely");
assert.match(js, /const content = document\.querySelector\("#ideaContent"\)\.value\.trim\(\)/,
  "Create and edit use combined content");

console.log("PASS: combined content UI and localStorage migration");
