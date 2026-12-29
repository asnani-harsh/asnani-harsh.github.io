const API_BASE_URL = (window.PORTFOLIO_API_URL || "https://harsh-asnani-portfolio-backend.onrender.com").replace(/\/+$/, "");

const themeToggle = document.querySelector("#theme-toggle");
const themeToggleLabel = document.querySelector("#theme-toggle-label");
const themeToggleIcon = document.querySelector("#theme-toggle-icon");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
let savedTheme = null;

try {
  savedTheme = localStorage.getItem("portfolio-theme");
} catch (error) {
  console.warn("Could not read the saved theme preference:", error);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
  themeToggle.title = `Switch to ${isDark ? "light" : "dark"} mode`;
  themeToggleLabel.textContent = isDark ? "Light mode" : "Dark mode";
  themeToggleIcon.textContent = isDark ? "☀" : "☾";
  themeColorMeta.content = isDark ? "#151b17" : "#f4f3ef";
}

applyTheme(savedTheme === "dark" ? "dark" : "light");

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("portfolio-theme", nextTheme);
  } catch (error) {
    console.warn("Could not save the theme preference:", error);
  }
  applyTheme(nextTheme);
});

const chatPanel = document.querySelector("#chat-panel");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatMessages = document.querySelector("#chat-messages");
const sendButton = document.querySelector("#send-button");
const connectionStatus = document.querySelector("#connection-status");
let isSending = false;

function setConnectionStatus(online) {
  chatPanel.classList.toggle("is-online", online);
  chatPanel.classList.toggle("is-offline", !online);
  connectionStatus.textContent = online ? "Assistant is online" : "Start the backend to chat";
}

function createMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message message-${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "h";
    message.append(avatar);
  }

  const content = document.createElement("div");
  content.className = "message-content";
  const body = document.createElement("p");
  body.textContent = text;
  content.append(body);

  if (role !== "typing") {
    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = "JUST NOW";
    content.append(time);
  }

  message.append(content);
  return message;
}

function scrollMessagesToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendQuestion(question) {
  const cleanQuestion = question.trim();
  if (!cleanQuestion || isSending) return;

  isSending = true;
  sendButton.disabled = true;
  chatInput.value = "";
  chatMessages.append(createMessage("user", cleanQuestion));

  const pendingMessage = document.createElement("div");
  pendingMessage.className = "message message-assistant";
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = "h";
  const pendingContent = document.createElement("div");
  pendingContent.className = "message-content";
  const typing = document.createElement("div");
  typing.className = "typing-indicator";
  typing.setAttribute("aria-label", "Harsh’s AI is thinking");
  for (let index = 0; index < 3; index += 1) {
    typing.append(document.createElement("span"));
  }
  pendingContent.append(typing);
  pendingMessage.append(avatar, pendingContent);
  chatMessages.append(pendingMessage);
  scrollMessagesToBottom();

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: cleanQuestion }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.detail || "The assistant could not answer right now.");
    }
    if (typeof result.answer !== "string" || !result.answer.trim()) {
      throw new Error("The assistant returned an empty reply.");
    }

    pendingMessage.replaceWith(createMessage("assistant", result.answer));
    setConnectionStatus(true);
  } catch (error) {
    pendingMessage.replaceWith(
      createMessage(
        "assistant",
        "I couldn’t reach the assistant just now. Please check that the backend is running, then try again.",
      ),
    );
    setConnectionStatus(false);
    console.error("Portfolio chat request failed:", error);
  } finally {
    isSending = false;
    sendButton.disabled = false;
    chatInput.focus();
    scrollMessagesToBottom();
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendQuestion(chatInput.value);
});

chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    chatForm.requestSubmit();
  }
});

document.querySelectorAll(".suggestion-chip").forEach((button) => {
  button.addEventListener("click", () => sendQuestion(button.dataset.question || ""));
});

fetch(`${API_BASE_URL}/`)
  .then((response) => setConnectionStatus(response.ok))
  .catch(() => setConnectionStatus(false));
