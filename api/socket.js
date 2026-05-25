import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
app.use(express.static("public"));

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

let users = [];

io.on("connection", (socket) => {

  socket.on("join", (username) => {
    socket.username = username;

    users.push({ id: socket.id, username });

    io.emit("users", users);

    // send join event to frontend (TOP BAR)
    io.emit("system", {
      text: `💬 ${username} joined the chat`
    });
  });

  socket.on("sendMessage", (data) => {
    io.emit("message", data);
  });

  socket.on("typing", (name) => {
    socket.broadcast.emit("typing", name);
  });

  socket.on("stopTyping", () => {
    socket.broadcast.emit("stopTyping");
  });

  socket.on("disconnect", () => {

    const user = users.find(u => u.id === socket.id);

    users = users.filter(u => u.id !== socket.id);

    io.emit("users", users);

    // NEW: disconnect message (TOP BAR ONLY)
    if (user) {
      io.emit("system", {
        text: `👋 ${user.username} left the chat`
      });
    }
  });

});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});