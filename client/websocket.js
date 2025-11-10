export const socket = io();


socket.on("connect", () => console.log("Connected to server:", socket.id));

socket.on("hello", (msg) => console.log("Server Activated:", msg));

export function emitDrawLine(data) {
  socket.emit("draw-line", data);
}

export function emitClear() {
  socket.emit("clear-canvas");
}

export function emitUndo() {
  socket.emit("undo-action");
}

export function emitRedo(data) {
  socket.emit("redo-action", data);
}

export function emitCursor(x, y) {
  socket.emit("cursor-move", { x, y });
}
