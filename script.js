// -----------------------------
// Elements
// -----------------------------
const messagesEl = document.getElementById("messages");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");

const typingEl = document.getElementById("typing");

const clearBtn = document.getElementById("clearBtn");
const exportBtn = document.getElementById("exportBtn");
const themeBtn = document.getElementById("themeBtn");

const emojiBtn = document.getElementById("emojiBtn");
const emojiBox = document.getElementById("emojiBox");

const voiceBtn = document.getElementById("voiceBtn");

const chatList = document.getElementById("chatList");
const activeName = document.getElementById("activeName");
const activeStatus = document.getElementById("activeStatus");
const activeAvatar = document.getElementById("activeAvatar");

const toast = document.getElementById("toast");

// -----------------------------
// Storage
// -----------------------------
const STORAGE_KEY = "neoChat_v1";

let appData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  theme: "dark",
  activeChatId: "bot",
  chats: [
    {
      id: "bot",
      name: "Bot Assistant",
      avatar: "B",
      status: "Online • Auto replies",
      messages: [
        { id: crypto.randomUUID(), from: "bot", text: "Hi 👋 I’m NeoChat bot.", time: Date.now(), reactions: {} },
        { id: crypto.randomUUID(), from: "bot", text: "Try emojis 😄, reactions ❤️, voice 🎤 and multi chats!", time: Date.now(), reactions: {} }
      ]
    },
    {
      id: "friend",
      name: "Cyber Friend",
      avatar: "C",
      status: "Online • Chill mode 😎",
      messages: [
        { id: crypto.randomUUID(), from: "bot", text: "Yo 😎 what’s up?", time: Date.now(), reactions: {} }
      ]
    },
    {
      id: "mentor",
      name: "Mentor AI",
      avatar: "M",
      status: "Online • Advice + goals",
      messages: [
        { id: crypto.randomUUID(), from: "bot", text: "Tell me your goals for today.", time: Date.now(), reactions: {} }
      ]
    }
  ]
};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

// -----------------------------
// Toast
// -----------------------------
let toastTimer = null;
function showToast(msg) {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.remove("hidden");
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 1500);
}

// -----------------------------
// Helpers
// -----------------------------
function escapeHTML(str) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function scrollDown() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function showTyping(show) {
  typingEl.classList.toggle("hidden", !show);
}

function getActiveChat() {
  return appData.chats.find(c => c.id === appData.activeChatId);
}

function getChatById(id) {
  return appData.chats.find(c => c.id === id);
}

// -----------------------------
// Emoji Picker
// -----------------------------
const EMOJIS = ["😀","😄","😂","🥹","😍","😎","🤝","🔥","⚡","💡","🎯","📌","✅","❌","🧠","💀","🎮","🚀","💸","📈","📉","❤️","🫡","🥳"];

function renderEmojiPicker() {
  emojiBox.innerHTML = "";
  EMOJIS.forEach(e => {
    const b = document.createElement("button");
    b.className = "emoji";
    b.textContent = e;
    b.onclick = () => {
      msgInput.value += e;
      msgInput.focus();
    };
    emojiBox.appendChild(b);
  });
}

// -----------------------------
// Render Sidebar Chats
// -----------------------------
function renderChatList() {
  chatList.innerHTML = "";

  appData.chats.forEach(chat => {
    const last = chat.messages[chat.messages.length - 1];
    const lastText = last ? last.text.slice(0, 28) : "No messages";

    const item = document.createElement("div");
    item.className = "chat-item" + (chat.id === appData.activeChatId ? " active" : "");

    item.innerHTML = `
      <div class="avatar">${chat.avatar}</div>
      <div>
        <h4>${escapeHTML(chat.name)}</h4>
        <p>${escapeHTML(lastText)}</p>
      </div>
    `;

    item.onclick = () => {
      appData.activeChatId = chat.id;
      save();
      renderAll();
      showToast(`Opened: ${chat.name}`);
    };

    chatList.appendChild(item);
  });
}

// -----------------------------
// Render Active Header
// -----------------------------
function renderActiveHeader() {
  const chat = getActiveChat();
  if (!chat) return;

  activeName.textContent = chat.name;
  activeStatus.textContent = chat.status;
  activeAvatar.textContent = chat.avatar;
}

// -----------------------------
// Render Messages
// -----------------------------
function renderMessages() {
  messagesEl.innerHTML = "";
  const chat = getActiveChat();
  if (!chat) return;

  chat.messages.forEach(m => {
    const div = document.createElement("div");
    div.className = `msg ${m.from}`;
    div.dataset.mid = m.id;

    div.innerHTML = `
      <div class="text">${escapeHTML(m.text)}</div>
      <div class="time">${formatTime(m.time)}</div>
      <div class="reactions">
        <button class="react-btn" data-react="❤️">❤️</button>
        <button class="react-btn" data-react="😂">😂</button>
        <button class="react-btn" data-react="🔥">🔥</button>
        <button class="react-btn" data-react="😎">😎</button>
      </div>
    `;

    messagesEl.appendChild(div);
  });

  scrollDown();
  save();
}

// -----------------------------
// Reactions (event delegation)
// -----------------------------
messagesEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".react-btn");
  if (!btn) return;

  const emoji = btn.dataset.react;
  const msgBox = e.target.closest(".msg");
  if (!msgBox) return;

  const mid = msgBox.dataset.mid;
  const chat = getActiveChat();
  if (!chat) return;

  const msg = chat.messages.find(m => m.id === mid);
  if (!msg) return;

  // Toggle reaction
  msg.reactions[emoji] = !msg.reactions[emoji];

  // Visual feedback
  btn.style.opacity = msg.reactions[emoji] ? "1" : "0.6";

  save();
  showToast(`Reaction: ${emoji}`);
});

// -----------------------------
// Bot Reply
// -----------------------------
function botReply(userText) {
  const replies = [
    "Noted ✅",
    "That’s futuristic 😎",
    "Understood ⚡",
    "Nice 🔥",
    "Interesting... tell me more 🤔",
    "Okay 🚀",
    "Got it 💡"
  ];

  const t = userText.toLowerCase();
  let reply = replies[Math.floor(Math.random() * replies.length)];

  if (t.includes("hello") || t.includes("hi")) reply = "Hello 👋 Welcome to NeoChat!";
  if (t.includes("project")) reply = "Nice! What are you building today?";
  if (t.includes("study")) reply = "Study grind 🔥 Which subject?";
  if (t.includes("stock")) reply = "Stocks 📈📉 are risky — but interesting!";
  if (t.includes("bye")) reply = "Bye 👋 Come back anytime.";

  showTyping(true);

  setTimeout(() => {
    showTyping(false);

    const chat = getActiveChat();
    if (!chat) return;

    chat.messages.push({
      id: crypto.randomUUID(),
      from: "bot",
      text: reply,
      time: Date.now(),
      reactions: {}
    });

    renderMessages();
    renderChatList();
  }, 900);
}

// -----------------------------
// Send Message
// -----------------------------
function sendMessage(textOverride = null) {
  const text = (textOverride ?? msgInput.value).trim();
  if (!text) return;

  const chat = getActiveChat();
  if (!chat) return;

  chat.messages.push({
    id: crypto.randomUUID(),
    from: "user",
    text,
    time: Date.now(),
    reactions: {}
  });

  msgInput.value = "";
  renderMessages();
  renderChatList();

  // Bot replies only for bot-like chats
  if (chat.id === "bot" || chat.id === "mentor" || chat.id === "friend") {
    botReply(text);
  }
}

// -----------------------------
// Voice message UI (simulated)
// -----------------------------
let recording = false;
voiceBtn.addEventListener("click", () => {
  recording = !recording;

  if (recording) {
    voiceBtn.textContent = "⏺ Recording...";
    showToast("Recording voice... (simulated)");
  } else {
    voiceBtn.textContent = "🎤 Voice";
    showToast("Voice sent 🎤");

    sendMessage("🎤 Voice message (simulated)");
  }
});

// -----------------------------
// Export Chat
// -----------------------------
function exportChat() {
  const chat = getActiveChat();
  if (!chat) return;

  const dataStr = JSON.stringify(chat, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${chat.name.replace(/\s+/g, "-").toLowerCase()}-chat.json`;
  a.click();

  URL.revokeObjectURL(url);
  showToast("Exported chat ✅");
}

// -----------------------------
// Clear Chat
// -----------------------------
function clearChat() {
  const ok = confirm("Clear messages in this chat?");
  if (!ok) return;

  const chat = getActiveChat();
  if (!chat) return;

  chat.messages = [
    {
      id: crypto.randomUUID(),
      from: "bot",
      text: "Chat cleared 🧹 Start again!",
      time: Date.now(),
      reactions: {}
    }
  ];

  renderAll();
  showToast("Chat cleared");
}

// -----------------------------
// Theme Toggle
// -----------------------------
function applyTheme() {
  if (appData.theme === "light") document.body.classList.add("light");
  else document.body.classList.remove("light");
}

function toggleTheme() {
  appData.theme = appData.theme === "dark" ? "light" : "dark";
  save();
  applyTheme();
  showToast(`Theme: ${appData.theme}`);
}

// -----------------------------
// Render All
// -----------------------------
function renderAll() {
  applyTheme();
  renderEmojiPicker();
  renderChatList();
  renderActiveHeader();
  renderMessages();
}

// -----------------------------
// Events
// -----------------------------
sendBtn.addEventListener("click", () => sendMessage());
msgInput.addEventListener("keydown", (e) => e.key === "Enter" && sendMessage());

emojiBtn.addEventListener("click", () => {
  emojiBox.classList.toggle("hidden");
});

themeBtn.addEventListener("click", toggleTheme);
exportBtn.addEventListener("click", exportChat);
clearBtn.addEventListener("click", clearChat);

// -----------------------------
// Start
// -----------------------------
renderAll();
showToast("Welcome to NeoChat ⚡");
