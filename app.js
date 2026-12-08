const STORAGE_KEY = "idea-board-v1";
const BOARD_TITLE_KEY = "idea-board-title-v1";
const DEFAULT_BOARD_TITLE = "Idea Board";

let ideas = loadIdeas();
let pendingAttachment = null;

const grid = document.querySelector("#ideaGrid");
const ideaDialog = document.querySelector("#ideaDialog");
const ideaForm = document.querySelector("#ideaForm");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const boardTitleHeading = document.querySelector("#boardTitleHeading");
const boardTitleDialog = document.querySelector("#boardTitleDialog");
const boardTitleForm = document.querySelector("#boardTitleForm");
const boardTitleInput = document.querySelector("#boardTitleInput");

function loadBoardTitle() {
  try {
    const stored = localStorage.getItem(BOARD_TITLE_KEY);
    const title = typeof stored === "string" ? stored.trim() : "";
    return title || DEFAULT_BOARD_TITLE;
  } catch {
    return DEFAULT_BOARD_TITLE;
  }
}

let boardTitle = loadBoardTitle();

function applyBoardTitle(title) {
  boardTitle = typeof title === "string" && title.trim() ? title.trim() : DEFAULT_BOARD_TITLE;
  boardTitleHeading.textContent = boardTitle;
  document.title = boardTitle;
  try {
    localStorage.setItem(BOARD_TITLE_KEY, boardTitle);
  } catch {}
}

applyBoardTitle(boardTitle);

function loadIdeas() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (!Array.isArray(parsed)) return [];
    const normalized = parsed.map(migrateIdea).filter(Boolean);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return [];
  }
}

function migrateIdea(idea) {
  if (!idea || typeof idea !== "object") return null;
  const { notes: legacyNotes, content: legacyContent, votes: legacyVotes, voted: legacyVoted, ...preserved } = idea;
  let title = typeof idea.title === "string" ? idea.title.trim() : "";
  let description = typeof idea.description === "string" ? idea.description.trim() : "";
  if (typeof idea.content === "string" && idea.content.trim()) {
    const parts = splitContent(idea.content);
    if (!title) title = parts.title;
    if (!description) description = parts.description;
  }
  const notes = typeof idea.notes === "string" ? idea.notes.trim() : "";
  if (notes && !description.includes(notes)) {
    description = [description, notes].filter(Boolean).join("\n\n");
  }
  return {
    ...preserved,
    title: title || "Untitled idea",
    description,
    tags: Array.isArray(idea.tags) ? idea.tags.filter(tag => typeof tag === "string") : [],
    rating: Number.isInteger(idea.rating) ? Math.min(5, Math.max(0, idea.rating)) :
      (idea.voted === true ? 5 : 0),
    createdAt: Number.isFinite(idea.createdAt) ? idea.createdAt : Date.now()
  };
}

function splitContent(content) {
  const clean = String(content || "").trim();
  const lines = clean.split(/\r?\n/);
  const title = (lines.shift() || "").trim();
  const description = lines.join("\n").trim();
  return { title: title || "Untitled idea", description };
}

function saveIdeas() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
  } catch {
    alert("Could not save. The board may be too large for browser storage.");
  }
}

function escapeHtml(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}

function visibleIdeas() {
  const query = searchInput.value.trim().toLowerCase();
  let result = ideas.filter(idea =>
    !query ||
    idea.title.toLowerCase().includes(query) ||
    idea.description.toLowerCase().includes(query) ||
    idea.tags.some(tag => tag.toLowerCase().includes(query))
  );

  if (sortSelect.value === "rating") result.sort((a, b) => b.rating - a.rating);
  if (sortSelect.value === "newest") result.sort((a, b) => b.createdAt - a.createdAt);
  if (sortSelect.value === "title") result.sort((a, b) => a.title.localeCompare(b.title));
  return result;
}

function render() {
  const items = visibleIdeas();
  if (!items.length) {
    grid.innerHTML = `<div class="empty">${ideas.length ? "No ideas match your search." : "No ideas yet. Add the first one."}</div>`;
    return;
  }

  grid.innerHTML = items.map(idea => `
    <article class="idea-card">
      <h2>${escapeHtml(idea.title)}</h2>
      ${idea.description ? `<p class="description">${escapeHtml(idea.description)}</p>` : ""}
      ${idea.attachment ? `<a class="attachment" href="${idea.attachment.data}" download="${escapeHtml(idea.attachment.name)}">📎 ${escapeHtml(idea.attachment.name)}</a>` : ""}
      ${idea.tags.length ? `<div class="tags">${idea.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
      <div class="card-actions">
        <div class="star-rating" role="radiogroup" aria-label="Rating for ${escapeHtml(idea.title)}">
          ${[1,2,3,4,5].map(star => `<button class="star ${star <= idea.rating ? "filled" : ""}" type="button" role="radio" aria-checked="${idea.rating === star}" aria-label="${star} star${star === 1 ? "" : "s"}" data-action="rating" data-rating="${star}" data-id="${idea.id}">★</button>`).join("")}
        </div>
        <button class="text-button" type="button" data-action="edit" data-id="${idea.id}">Edit</button>
        <button class="text-button delete" type="button" data-action="delete" data-id="${idea.id}" aria-label="Delete idea">Delete</button>
      </div>
    </article>
  `).join("");
}

function openIdeaDialog(idea = null) {
  document.querySelector("#dialogTitle").textContent = idea ? "Edit idea" : "New idea";
  document.querySelector("#ideaId").value = idea?.id || "";
  document.querySelector("#ideaTitle").value = idea?.title || "";
  document.querySelector("#ideaDescription").value = idea?.description || "";
  document.querySelector("#ideaTags").value = idea?.tags.join(", ") || "";
  document.querySelector("#ideaAttachment").value = "";
  pendingAttachment = idea?.attachment || null;
  showAttachmentPreview(pendingAttachment);
  ideaDialog.showModal();
  document.querySelector("#ideaTitle").focus();
}

function showAttachmentPreview(attachment) {
  const preview = document.querySelector("#attachmentPreview");
  if (!attachment) {
    preview.innerHTML = "";
  } else if (attachment.type.startsWith("image/")) {
    preview.innerHTML = `<img src="${attachment.data}" alt="${escapeHtml(attachment.name)}">`;
  } else {
    preview.innerHTML = `<span>${escapeHtml(attachment.name)}</span>`;
  }
}

document.querySelector("#newIdeaBtn").addEventListener("click", () => openIdeaDialog());
document.querySelector("#editBoardTitleBtn").addEventListener("click", () => {
  boardTitleInput.value = boardTitle;
  boardTitleDialog.showModal();
  boardTitleInput.focus();
});
document.querySelector("#closeBoardTitleBtn").addEventListener("click", () => boardTitleDialog.close());
document.querySelector("#cancelBoardTitleBtn").addEventListener("click", () => boardTitleDialog.close());
document.querySelector("#resetBoardTitleBtn").addEventListener("click", () => {
  applyBoardTitle(DEFAULT_BOARD_TITLE);
  boardTitleDialog.close();
});
boardTitleForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!boardTitleForm.reportValidity()) return;
  applyBoardTitle(boardTitleInput.value);
  boardTitleDialog.close();
});

function closeIdeaDialog() {
  pendingAttachment = null;
  ideaDialog.close();
}

document.querySelector("#cancelBtn").addEventListener("click", closeIdeaDialog);
document.querySelector("#closeIdeaBtn").addEventListener("click", closeIdeaDialog);

ideaForm.addEventListener("submit", event => {
  const submitter = event.submitter;
  if (submitter?.value === "cancel") return;
  event.preventDefault();
  if (!ideaForm.reportValidity()) return;

  const id = document.querySelector("#ideaId").value;
  const title = document.querySelector("#ideaTitle").value.trim();
  const description = document.querySelector("#ideaDescription").value.trim();
  const tags = document.querySelector("#ideaTags").value
    .split(",").map(tag => tag.trim()).filter(Boolean);

  if (id) {
    const idea = ideas.find(item => item.id === id);
    Object.assign(idea, { title, description, tags, attachment: pendingAttachment });
  } else {
    ideas.push({
      id: crypto.randomUUID(),
      title,
      description,
      tags,
      attachment: pendingAttachment,
      rating: 0,
      createdAt: Date.now()
    });
  }
  saveIdeas();
  render();
  ideaDialog.close();
});

document.querySelector("#ideaAttachment").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    alert("Please choose a file smaller than 2 MB.");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    pendingAttachment = { name: file.name, type: file.type, data: reader.result };
    showAttachmentPreview(pendingAttachment);
  };
  reader.readAsDataURL(file);
});

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const idea = ideas.find(item => item.id === button.dataset.id);
  if (!idea) return;

  if (button.dataset.action === "rating") {
    idea.rating = Math.min(5, Math.max(1, Number(button.dataset.rating)));
  } else if (button.dataset.action === "edit") {
    openIdeaDialog(idea);
  } else if (button.dataset.action === "delete") {
    if (confirm(`Delete "${idea.title}"?`)) ideas = ideas.filter(item => item.id !== idea.id);
  }
  saveIdeas();
  render();
});


searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
render();
