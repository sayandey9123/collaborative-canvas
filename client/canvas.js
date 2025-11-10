import { socket, emitDrawLine, emitClear, emitUndo, emitRedo, emitCursor } from "./websocket.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const cursorLayer = document.getElementById("cursorLayer");
const cursorCtx = cursorLayer.getContext("2d");

ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.lineWidth = 3;
ctx.strokeStyle = "#000000";

let drawing = false;
let lastX = 0, lastY = 0;
let erasing = false;

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");
const eraserBtn = document.getElementById("eraserBtn");
const clearBtn = document.getElementById("clearBtn");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const userList = document.getElementById("userList");

let actions = [];     
let undone = [];         

colorPicker.addEventListener("input", (e) => {
  if (!erasing) ctx.strokeStyle = e.target.value;
});

brushSize.addEventListener("input", (e) => {
  ctx.lineWidth = e.target.value;
});

eraserBtn.addEventListener("click", () => {
  erasing = !erasing;
  ctx.strokeStyle = erasing ? "#ffffff" : colorPicker.value;
  eraserBtn.textContent = erasing ? "Eraser (On)" : "Eraser";
});

clearBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  actions = [];
  undone  = [];
  emitClear();
});

undoBtn.addEventListener("click", () => {
  if (!actions.length) return;
  const last = actions.pop();
  undone.push(last);           
  emitUndo();
  redrawAll();
});

redoBtn.addEventListener("click", () => {
  if (!undone.length) return;
  const a = undone.pop();
  actions.push(a);
  emitRedo(a);
  drawLine(a);
});

canvas.addEventListener("mousedown", (e) => {
  drawing = true;
  [lastX, lastY] = [e.offsetX, e.offsetY];
});

canvas.addEventListener("mouseup", () => (drawing = false));
canvas.addEventListener("mouseleave", () => (drawing = false));

canvas.addEventListener("mousemove", (e) => {
  if (!drawing) return;

  const [x0, y0, x1, y1] = [lastX, lastY, e.offsetX, e.offsetY];
  const action = {
    x0, y0, x1, y1,
    color: ctx.strokeStyle,
    lineWidth: ctx.lineWidth,
  };

  drawLine(action);
  actions.push(action);

  if (undone.length) undone = [];

  emitDrawLine(action);
  [lastX, lastY] = [x1, y1];
  emitCursor(e.offsetX, e.offsetY);
});

socket.on("draw-line", (data) => {
  const prevColor = ctx.strokeStyle;
  const prevWidth = ctx.lineWidth;

  drawLine(data);
  ctx.strokeStyle = prevColor;
  ctx.lineWidth   = prevWidth;

  actions.push(data);
  if (undone.length) undone = [];
});

socket.on("clear-canvas", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  actions = [];
  undone  = [];
});

socket.on("undo-action", () => {
  if (actions.length) {
    const last = actions.pop();
    undone.push(last);
  }
  redrawAll();
});

socket.on("redo-action", (data) => {
  actions.push(data);
  
  const idx = undone.findIndex(u =>
    u.x0 === data.x0 && u.y0 === data.y0 &&
    u.x1 === data.x1 && u.y1 === data.y1 &&
    u.color === data.color && u.lineWidth === data.lineWidth
  );
  if (idx !== -1) undone.splice(idx, 1);

  const prevColor = ctx.strokeStyle;
  const prevWidth = ctx.lineWidth;
  drawLine(data);
  ctx.strokeStyle = prevColor;
  ctx.lineWidth   = prevWidth;
});

socket.on("load-canvas", (actionsFromServer) => {
  actions = [...actionsFromServer];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  actions.forEach((a) => drawLine(a));
  console.log(`Loaded ${actions.length} previous actions from server`);
});

socket.on("user-list", (users) => {
  userList.innerHTML = `
    <div><strong>Users Online:</strong> ${users.length}</div>
    <ul class="user-list-ul">
      ${users
        .map(
          (u) => `
          <li>
            <span class="user-color" style="background:${u.color}"></span>
            ${u.name}
          </li>`
        )
        .join("")}
    </ul>
  `;
});


const cursors = {};

socket.on("cursor-move", ({ id, x, y, color }) => {
  cursors[id] = { x, y, color };
});

socket.on("user-left", (id) => {
  delete cursors[id];
});

function drawLine({ x0, y0, x1, y1, color, lineWidth }) {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth   = lineWidth;
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function redrawAll() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const a of actions) drawLine(a);
}

function renderCursors() {
  cursorCtx.clearRect(0, 0, cursorLayer.width, cursorLayer.height);
  for (const id in cursors) {
    const { x, y, color } = cursors[id];
    cursorCtx.fillStyle = color;
    cursorCtx.beginPath();
    cursorCtx.arc(x, y, 4, 0, Math.PI * 2);
    cursorCtx.fill();
  }
  requestAnimationFrame(renderCursors);
}
renderCursors();

console.log("Canvas ready");
