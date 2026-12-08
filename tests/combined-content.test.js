const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

assert.match(html, /id="ideaTitle"[^>]*required/, "Title field is present and required");
assert.match(html, /id="ideaDescription"[^>]*required/, "Description field is the combined description field");
assert.doesNotMatch(html, /notesDialog|ideaNotes|data-action="notes"/,
  "Separate Notes UI and data path are removed");
assert.match(js, /const notes = typeof idea\.notes === "string"/,
  "Legacy notes are detected for migration");
assert.match(js, /description = \[description, notes\]\.filter\(Boolean\)\.join\("\\n\\n"\)/,
  "Legacy notes are appended into description");
assert.match(js, /const \{ notes: legacyNotes, content: legacyContent, \.\.\.preserved \} = idea/,
  "Legacy notes and combined-content keys are removed from persisted data");

console.log("PASS: notes are migrated into description and Notes UI is removed");
