const STORAGE_KEY = "idea-board-v1";

let ideas = loadIdeas();
let pendingAttachment = null;

const grid = document.querySelector("#ideaGrid");
const ideaDialog = document.querySelector("#ideaDialog");
const ideaForm = document.querySelector("#ideaForm");
const notesDialog = document.querySelector("#notesDialog");
const notesForm = document.querySelector("#notesForm");
const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");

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
  let content = typeof idea.content === "string" ? idea.content.trim() : "";
  if (!content) {
    const title = typeof idea.title === "string" ? idea.title.trim() : "";
    const description = typeof idea.description === "string" ? idea.description.trim() : "";
    content = [title, description].filter(Boolean).join("\n\n");
  }
  const parts = splitContent(content);
  return {
    ...idea,
    content,
    title: parts.title,
    description: parts.description,
    tags: Array.isArray(idea.tags) ? idea.tags.filter(tag => typeof tag === "string") : [],
    notes: typeof idea.notes === "string" ? idea.notes : "",
    votes: Number.isFinite(idea.votes) ? idea.votes : 0,
    voted: Boolean(idea.voted),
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
    idea.content.toLowerCase().includes(query) ||
    idea.tags.some(tag => tag.toLowerCase().includes(query))
  );

  if (sortSelect.value === "votes") result.sort((a, b) => b.votes - a.votes);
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
      <h2>${escapeHtml(splitContent(idea.content).title)}</h2>
      ${splitContent(idea.content).description ? `<p class="description">${escapeHtml(splitContent(idea.content).description)}</p>` : ""}
      ${idea.attachment ? `<a class="attachment" href="${idea.attachment.data}" download="${escapeHtml(idea.attachment.name)}">📎 ${escapeHtml(idea.attachment.name)}</a>` : ""}
      ${idea.tags.length ? `<div class="tags">${idea.tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
      <div class="card-actions">
        <button class="vote ${idea.voted ? "voted" : ""}" type="button" data-action="vote" data-id="${idea.id}" aria-label="${idea.voted ? "Remove vote" : "Vote"}">▲ ${idea.votes}</button>
        <button class="text-button" type="button" data-action="notes" data-id="${idea.id}">Notes${idea.notes ? " •" : ""}</button>
        <button class="text-button" type="button" data-action="edit" data-id="${idea.id}">Edit</button>
        <button class="text-button delete" type="button" data-action="delete" data-id="${idea.id}" aria-label="Delete idea">Delete</button>
      </div>
    </article>
  `).join("");
}

function openIdeaDialog(idea = null) {
  document.querySelector("#dialogTitle").textContent = idea ? "Edit idea" : "New idea";
  document.querySelector("#ideaId").value = idea?.id || "";
  document.querySelector("#ideaContent").value = idea?.content || "";
  document.querySelector("#ideaTags").value = idea?.tags.join(", ") || "";
  document.querySelector("#ideaAttachment").value = "";
  pendingAttachment = idea?.attachment || null;
  showAttachmentPreview(pendingAttachment);
  ideaDialog.showModal();
  document.querySelector("#ideaContent").focus();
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
  const content = document.querySelector("#ideaContent").value.trim();
  const parts = splitContent(content);
  const tags = document.querySelector("#ideaTags").value
    .split(",").map(tag => tag.trim()).filter(Boolean);

  if (id) {
    const idea = ideas.find(item => item.id === id);
    Object.assign(idea, { content, title: parts.title, description: parts.description, tags, attachment: pendingAttachment });
  } else {
    ideas.push({
      id: crypto.randomUUID(),
      content,
      title: parts.title,
      description: parts.description,
      tags,
      attachment: pendingAttachment,
      notes: "",
      votes: 0,
      voted: false,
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

  if (button.dataset.action === "vote") {
    idea.voted = !idea.voted;
    idea.votes += idea.voted ? 1 : -1;
  } else if (button.dataset.action === "notes") {
    document.querySelector("#notesIdeaId").value = idea.id;
    document.querySelector("#ideaNotes").value = idea.notes;
    notesDialog.showModal();
  } else if (button.dataset.action === "edit") {
    openIdeaDialog(idea);
  } else if (button.dataset.action === "delete") {
    if (confirm(`Delete "${splitContent(idea.content).title}"?`)) ideas = ideas.filter(item => item.id !== idea.id);
  }
  saveIdeas();
  render();
});

notesForm.addEventListener("submit", event => {
  const submitter = event.submitter;
  if (submitter?.value === "cancel") return;
  event.preventDefault();
  const idea = ideas.find(item => item.id === document.querySelector("#notesIdeaId").value);
  if (idea) {
    idea.notes = document.querySelector("#ideaNotes").value.trim();
    saveIdeas();
    render();
  }
  notesDialog.close();
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
render();
