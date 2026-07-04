const conversations = [
  {
    id: "avery",
    name: "Avery Morgan",
    initials: "AM",
    status: "Online now",
    role: "Product Lead at Northstar",
    type: "direct",
    unread: 2,
    time: "10:42",
    preview: "Let us lock the scope today and keep design review tight.",
    files: [
      { name: "Q3 launch plan.pdf", meta: "2.4 MB" },
      { name: "Research notes.docx", meta: "840 KB" },
    ],
    notes: ["Decision needed on invite flow.", "Review handoff is scheduled for Friday."],
    messages: [
      { direction: "incoming", author: "Avery", time: "10:14", text: "Morning. I cleaned up the launch notes and marked the risky dependencies." },
      { direction: "outgoing", author: "You", time: "10:18", text: "Good. I will keep the review focused on account setup, notifications, and billing states." },
      { direction: "incoming", author: "Avery", time: "10:42", text: "Let us lock the scope today and keep design review tight." },
    ],
  },
  {
    id: "design",
    name: "Design Systems",
    initials: "DS",
    status: "4 members active",
    role: "Internal channel",
    type: "teams",
    unread: 0,
    time: "09:58",
    preview: "Token naming is merged. Components are ready for QA.",
    files: [
      { name: "component-audit.xlsx", meta: "1.1 MB" },
      { name: "tokens-v2.json", meta: "54 KB" },
    ],
    notes: ["Button and input states are complete.", "Next pass is table density."],
    messages: [
      { direction: "incoming", author: "Priya", time: "09:33", text: "The compact table styles now match the dashboard patterns." },
      { direction: "incoming", author: "Mateo", time: "09:51", text: "Token naming is merged. Components are ready for QA." },
      { direction: "outgoing", author: "You", time: "09:58", text: "I will review focus states before lunch." },
    ],
  },
  {
    id: "maya",
    name: "Maya Chen",
    initials: "MC",
    status: "Away",
    role: "Customer Success Manager",
    type: "direct",
    unread: 1,
    time: "Yesterday",
    preview: "Enterprise feedback is cleaner than expected.",
    files: [
      { name: "account-summary.pdf", meta: "730 KB" },
      { name: "customer-quotes.txt", meta: "18 KB" },
    ],
    notes: ["Customer wants better audit trail export.", "No blocker on rollout timing."],
    messages: [
      { direction: "incoming", author: "Maya", time: "16:06", text: "Enterprise feedback is cleaner than expected." },
      { direction: "incoming", author: "Maya", time: "16:08", text: "The only repeated ask is stronger export controls for admins." },
      { direction: "outgoing", author: "You", time: "16:14", text: "That is useful. I will add it to the next planning pass." },
    ],
  },
  {
    id: "ops",
    name: "Operations",
    initials: "OP",
    status: "12 members",
    role: "Operations channel",
    type: "teams",
    unread: 0,
    time: "Mon",
    preview: "Incident review notes are attached for sign-off.",
    files: [
      { name: "incident-review.pdf", meta: "3.8 MB" },
      { name: "runbook.md", meta: "22 KB" },
    ],
    notes: ["Runbook owner changed to platform team.", "Sign-off pending from finance operations."],
    messages: [
      { direction: "incoming", author: "Nolan", time: "11:20", text: "Incident review notes are attached for sign-off." },
      { direction: "outgoing", author: "You", time: "11:24", text: "I added the timeline correction and left one question on escalation routing." },
    ],
  },
  {
    id: "sam",
    name: "Sam Rivera",
    initials: "SR",
    status: "Last seen 20m ago",
    role: "Frontend Engineer",
    type: "direct",
    unread: 0,
    time: "Mon",
    preview: "The prototype is ready, but the mobile header still needs polish.",
    files: [
      { name: "prototype-link.url", meta: "1 KB" },
      { name: "mobile-header.png", meta: "420 KB" },
    ],
    notes: ["Mobile header spacing needs one more pass.", "Prototype uses static demo data."],
    messages: [
      { direction: "incoming", author: "Sam", time: "14:02", text: "The prototype is ready, but the mobile header still needs polish." },
      { direction: "outgoing", author: "You", time: "14:16", text: "Send the screenshot. I will check spacing and tap targets." },
    ],
  },
];

const conversationList = document.querySelector("#conversationList");
const messageStream = document.querySelector("#messageStream");
const searchInput = document.querySelector("#searchInput");
const filterTabs = document.querySelectorAll(".filter-tab");
const activeAvatar = document.querySelector("#activeAvatar");
const activeName = document.querySelector("#activeName");
const activeStatus = document.querySelector("#activeStatus");
const profileAvatar = document.querySelector("#profileAvatar");
const profileName = document.querySelector("#profileName");
const profileRole = document.querySelector("#profileRole");
const fileList = document.querySelector("#fileList");
const notesList = document.querySelector("#notesList");
const composerForm = document.querySelector("#composerForm");
const messageInput = document.querySelector("#messageInput");
const mobileMenu = document.querySelector("#mobileMenu");
const sidebar = document.querySelector(".sidebar");

let activeFilter = "all";
let activeConversationId = conversations[0].id;

searchInput.addEventListener("input", renderConversationList);

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    activeFilter = tab.dataset.filter;
    renderConversationList();
  });
});

conversationList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-conversation-id]");
  if (!button) return;
  activeConversationId = button.dataset.conversationId;
  const conversation = getActiveConversation();
  conversation.unread = 0;
  sidebar.classList.remove("open");
  render();
});

composerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;

  const conversation = getActiveConversation();
  conversation.messages.push({
    direction: "outgoing",
    author: "You",
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    text,
  });
  conversation.preview = text;
  conversation.time = "Now";
  messageInput.value = "";
  render();
});

mobileMenu.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});

render();

function render() {
  renderConversationList();
  renderActiveConversation();
}

function renderConversationList() {
  const term = searchInput.value.trim().toLowerCase();
  const visible = conversations.filter((conversation) => {
    const matchesSearch = [conversation.name, conversation.preview, conversation.role].some((value) =>
      value.toLowerCase().includes(term)
    );
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "unread" && conversation.unread > 0) ||
      (activeFilter === "teams" && conversation.type === "teams");

    return matchesSearch && matchesFilter;
  });

  if (!visible.length) {
    conversationList.innerHTML = `<div class="empty-state">No conversations match this view.</div>`;
    return;
  }

  conversationList.innerHTML = visible
    .map(
      (conversation) => `
        <button class="conversation ${conversation.id === activeConversationId ? "active" : ""}" type="button" data-conversation-id="${conversation.id}">
          <span class="avatar">${escapeHtml(conversation.initials)}</span>
          <span class="conversation-meta">
            <span class="conversation-top">
              <span class="conversation-name">${escapeHtml(conversation.name)}</span>
              <span class="conversation-time">${escapeHtml(conversation.time)}</span>
            </span>
            <span class="conversation-preview">${escapeHtml(conversation.preview)}</span>
          </span>
          ${conversation.unread ? `<span class="unread-badge">${conversation.unread}</span>` : "<span></span>"}
        </button>
      `
    )
    .join("");
}

function renderActiveConversation() {
  const conversation = getActiveConversation();
  activeAvatar.textContent = conversation.initials;
  activeName.textContent = conversation.name;
  activeStatus.textContent = conversation.status;
  profileAvatar.textContent = conversation.initials;
  profileName.textContent = conversation.name;
  profileRole.textContent = conversation.role;

  messageStream.innerHTML = `
    <div class="day-divider">Today</div>
    ${conversation.messages.map(renderMessage).join("")}
    <span class="typing">${escapeHtml(conversation.name.split(" ")[0])} is viewing this conversation</span>
  `;
  messageStream.scrollTop = messageStream.scrollHeight;

  fileList.innerHTML = conversation.files
    .map(
      (file) => `
        <article class="file-card">
          <span class="file-icon">□</span>
          <span>
            <strong>${escapeHtml(file.name)}</strong>
            <span>${escapeHtml(file.meta)}</span>
          </span>
        </article>
      `
    )
    .join("");

  notesList.innerHTML = conversation.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
}

function renderMessage(message) {
  return `
    <article class="message ${message.direction}">
      <div class="bubble">
        <div class="message-meta">
          <span class="message-author">${escapeHtml(message.author)}</span>
          <span class="message-time">${escapeHtml(message.time)}</span>
        </div>
        <p>${escapeHtml(message.text)}</p>
      </div>
    </article>
  `;
}

function getActiveConversation() {
  return conversations.find((conversation) => conversation.id === activeConversationId) || conversations[0];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}
