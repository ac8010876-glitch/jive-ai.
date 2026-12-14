const JIVE_API_URL = "https://jive-app.lovable.app/api/chat";
let conversation = [];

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

  const waiting = addBubble("Thinking…", "assistant");
  try {
    conversation.push({ role: "user", content: text });
    const response = await fetch(JIVE_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation.slice(-20) })
    });
    if (!response.ok) throw new Error(`Server returned ${response.status}`);
    if (!response.body) throw new Error("JIVE returned no answer stream");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let reply = "";
    let complete = false;
    while (true) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let newline;
      while ((newline = buffer.indexOf("\n")) !== -1) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        if (!line) continue;
        const event = JSON.parse(line);
        if (event.type === "text") {
          reply += event.text;
          waiting.textContent = reply;
        } else if (event.type === "error") {
          throw new Error(event.error);
        } else if (event.type === "done") {
          complete = true;
        }
      }
      if (done) break;
    }
    if (!complete || !reply.trim()) throw new Error("JIVE could not finish the answer.");
    conversation.push({ role: "assistant", content: reply });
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
