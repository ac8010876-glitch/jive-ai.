/*
  JIVE CONNECTION:
  Set this to your EXISTING JIVE backend endpoint.
  The endpoint must accept POST JSON: { "message": "..." }
  and return JSON: { "reply": "..." }.
  Do not put private API keys in this file.
*/
const JIVE_API_URL = ""; // Example: "https://your-secure-backend.example.com/chat"

const form = document.querySelector("#composer");
const input = document.querySelector("#message");
const chat = document.querySelector("#chat");
const welcome = document.querySelector("#welcome");
const statusLine = document.querySelector("#status");
const sendButton = document.querySelector("#send");

function addBubble(text, role) {
  const el = document.createElement("div");
  el.className = `bubble ${role}`;
  el.textContent = text;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}

async function sendMessage(text) {
  if (!text.trim()) return;
  welcome.classList.add("hidden");
  addBubble(text, "user");
  input.value = "";
  sendButton.disabled = true;
  statusLine.textContent = "Connecting to JIVE…";

  if (!JIVE_API_URL) {
    addBubble("Your JIVE interface is ready, but its AI connection has not been configured yet. Add your existing JIVE backend URL in app.js. Do not paste an API secret here.", "assistant");
    statusLine.textContent = "AI backend not connected";
    sendButton.disabled = false;
    return;
  }

  const waiting = addBubble("Thinking…", "assistant");
  try {
    const response = await fetch(JIVE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });
    if (!response.ok) throw new Error(`Server returned ${response.status}`);
    const data = await response.json();
    waiting.textContent = data.reply || "The JIVE server returned no reply.";
    statusLine.textContent = "";
  } catch (err) {
    waiting.textContent = "I couldn't reach the JIVE server. Check the backend URL and server settings.";
    statusLine.textContent = "Connection problem";
  } finally {
    sendButton.disabled = false;
    input.focus();
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  sendMessage(input.value);
});
document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
});

let installPrompt;
const installButton = document.querySelector("#install");
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  installButton.classList.remove("hidden");
});
installButton.addEventListener("click", async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  installButton.classList.add("hidden");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
