const socket = io();

// ELEMENTS
const login = document.getElementById("login");
const joinBtn = document.getElementById("joinBtn");
const usernameInput = document.getElementById("usernameInput");

const messages = document.getElementById("messages");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const typing = document.getElementById("typing");
const users = document.getElementById("users");
const topbar = document.getElementById("topbar");

// USERNAME
let username = "";

/* JOIN CHAT */
joinBtn.onclick = () => {
  if (!usernameInput.value.trim()) return;

  username = usernameInput.value.trim();

  socket.emit("join", username);

  login.style.display = "none";

  // TOP MESSAGE
  showTop(`💬 ${username} joined the chat`);
};

/* SEND MESSAGE */
sendBtn.onclick = sendMessage;

function sendMessage() {
  if (!input.value.trim()) return;

  socket.emit("sendMessage", {
    id: Date.now(),
    username,
    text: input.value.trim(),
    time: new Date().toLocaleTimeString()
  });

  input.value = "";
}

/* RECEIVE MESSAGE */
socket.on("message", (data) => {

  if (data.username === "System") return;

  const div = document.createElement("div");
  div.classList.add("message");

  div.innerHTML = `
    <b>${data.username}</b><br>
    ${data.text}<br>
    <small>${data.time}</small>
  `;

  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
});

/* USERS LIST */
socket.on("users", (list) => {
  users.innerHTML = list
    .map(u => `<div>🟢 ${u.username}</div>`)
    .join("");
});

/* TYPING */
let typingTimeout;

input.addEventListener("input", () => {
  socket.emit("typing", username);

  clearTimeout(typingTimeout);

  typingTimeout = setTimeout(() => {
    socket.emit("stopTyping");
  }, 800);
});

socket.on("typing", (name) => {
  typing.innerText = `${name} is typing...`;
});

socket.on("stopTyping", () => {
  typing.innerText = "";
});

/* =========================
   TOP SYSTEM (JOIN + LEAVE)
========================= */

socket.on("system", (data) => {
  showTop(data.text);
});

/* TOP BAR FUNCTION */
function showTop(text) {
  topbar.style.display = "block";
  topbar.innerText = text;

  setTimeout(() => {
    topbar.style.display = "none";
  }, 3000);
}