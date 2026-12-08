# Idea Board

A dependency-free HTML/CSS/JavaScript idea board. It supports adding and editing ideas, voting and ranked sorting, searchable tags, notes, attachments, and browser persistence with `localStorage`.

## Preview

From the repository root, run a local HTTP server:

node tests/card-layout.test.js
node tests/star-rating.test.js
node tests/board-title.test.js
```bash
python3 -m http.server 8000
```

Open <http://127.0.0.1:8000> in a browser.

## Use

1. Click **New idea**, enter a title and optional details, tags, or attachment, then save.
2. Use one of the five accessible star buttons to rate an idea.
3. Rank with **Top rated**, sort by **Newest** or title, or search the board.
4. Use **Edit** to update the title and description.
5. Attachments are stored in the browser; files larger than 2 MB are rejected.

## Tests

Run the dependency-free cancel-dialog regression check:

```bash
node tests/cancel-dialog.test.js
node tests/combined-content.test.js
node tests/card-layout.test.js
node tests/star-rating.test.js
```
