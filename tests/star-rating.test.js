const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");

assert.match(html, /value="rating">Top rated/, "Sort control is Top rated");
assert.doesNotMatch(html, /Top voted|upvote|vote/i, "No legacy upvote sort/UI copy");
assert.match(js, /role="radiogroup"/, "Stars use an accessible radio group");
assert.match(js, /\[1,2,3,4,5\]/, "Rating has five star choices");
assert.match(js, /role="radio"/, "Stars are exposed as radio controls");
assert.match(js, /idea\.voted === true \? 5 : 0/, "Legacy voted migration is deterministic");
assert.doesNotMatch(js, /button\.dataset\.action === "vote"|data-action="vote"|"Remove vote"|"Top voted"/,
  "Upvote toggle UI and handler are removed");
assert.match(js, /if \(sortSelect\.value === "rating"\) result\.sort\(\(a, b\) => b\.rating - a\.rating\)/,
  "Top rated sorts by persisted rating");
assert.match(js, /rating: 0/, "New ideas start at rating zero");
assert.match(css, /\.star\.filled/, "Filled stars have visible selected state");

console.log("PASS: accessible 1-5 star rating, migration, and Top rated sorting");
