const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

assert.match(html, /id="closeIdeaBtn"[^>]*type="button"/, "× must be a button, not a form submit");
assert.match(html, /id="cancelBtn"[^>]*type="button"/, "Cancel must be a button, not a form submit");
assert.match(js, /function closeIdeaDialog\(\) \{[\s\S]*pendingAttachment = null;[\s\S]*ideaDialog\.close\(\);[\s\S]*\}/,
  "Cancel must clear pending attachment state and close the dialog");
assert.match(js, /#cancelBtn"\)\.addEventListener\("click", closeIdeaDialog/,
  "Cancel must have an explicit close handler");
assert.match(js, /#closeIdeaBtn"\)\.addEventListener\("click", closeIdeaDialog/,
  "× must have an explicit close handler");
assert.doesNotMatch(html, /id="ideaTitle"|id="ideaDescription"/,
  "Separate title and description fields must be removed");
assert.match(html, /id="ideaContent"[^>]*required/, "Combined idea content field must be required");

console.log("PASS: Cancel and × close outside form submission and do not save");
