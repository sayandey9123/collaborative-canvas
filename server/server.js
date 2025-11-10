const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { addAction, clearCanvas, undoAction, getAllActions } = require("./drawing-state");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const CLIENT_DIR = path.join(__dirname, "..", "client");
app.use(express.static(CLIENT_DIR));

const users = {};

function getRandomColor() {
  return "#" + Math.floor(Math.random() * 16777215).toString(16);
}

io.on("connection", (socket) => {
  console.log("A User connected:", socket.id);

  const userColor = getRandomColor();
  const userName = `User-${socket.id.substring(0, 4)}`;
  users[socket.id] = { id: socket.id, name: userName, color: userColor };

  socket.emit("hello", { message: `Welcome ${userName}!`, color: userColor });
  socket.emit("load-canvas", getAllActions()); 
  io.emit("user-list", Object.values(users));


  socket.on("draw-line", (data) => {
    addAction(data); 
    socket.broadcast.emit("draw-line", data);
  });

  socket.on("clear-canvas", () => {
    clearCanvas();
    io.emit("clear-canvas");
  });

  socket.on("undo-action", () => {
    undoAction();
    io.emit("undo-action");
  });

  socket.on("redo-action", (data) => {
    addAction(data);
    io.emit("redo-action", data);
  });

  socket.on("cursor-move", ({ x, y }) => {
    socket.broadcast.emit("cursor-move", {
      id: socket.id,
      x,
      y,
      color: users[socket.id]?.color || "#000000",
    });
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
    delete users[socket.id];
    io.emit("user-left", socket.id);
    io.emit("user-list", Object.values(users));
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server is running at http://localhost:${PORT}`));
