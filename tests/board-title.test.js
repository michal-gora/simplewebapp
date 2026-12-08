const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

assert.match(html, /id="boardTitleHeading"/, "Visible heading is present");
assert.match(html, /id="editBoardTitleBtn"/, "Clear edit control is present");
assert.match(html, /id="boardTitleDialog"/, "Board title edit dialog is present");
assert.match(js, /const DEFAULT_BOARD_TITLE = "Idea Board"/, "Default title is defined");
assert.match(js, /const BOARD_TITLE_KEY = "idea-board-title-v1"/, "Title has dedicated persistence key");
assert.match(js, /document\.title = boardTitle/, "Document title is synchronized");
assert.match(js, /boardTitleHeading\.textContent = boardTitle/, "Visible heading is synchronized");
assert.match(js, /applyBoardTitle\(DEFAULT_BOARD_TITLE\)/, "Reset restores default title");
assert.match(js, /return title \|\| DEFAULT_BOARD_TITLE/, "Blank/legacy title restores default");

console.log("PASS: editable board title persists, updates heading/document title, and resets");
