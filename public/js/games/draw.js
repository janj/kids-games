import { FRIENDS, loadImages, svg } from '../art.js';
import { load, save, sounds } from '../common.js';

const PAPER = '#ffffff';
const COLORS = [
  ['Red', '#e4472e'], ['Orange', '#ff9a2e'], ['Yellow', '#ffd400'], ['Green', '#3f9a4a'], ['Blue', '#2f8fdc'],
  ['Purple', '#8a4fc9'], ['Pink', '#f27bb0'], ['Brown', '#80542f'], ['Black', '#1f1b2e'], ['Rainbow', 'rainbow'],
];

const canvas = document.querySelector('#paper');
const ctx = canvas.getContext('2d');
const stampTray = document.querySelector('#stamps');
const stampButton = document.querySelector('#stamp');
const eraserButton = document.querySelector('#eraser');
const images = await loadImages([...FRIENDS, 'pear']);

// The picture is a list of things drawn, so undo and turning the iPad just
// draw it again. Positions are measured from the middle of the paper.
const saved = load('drawing', []);
let ops = Array.isArray(saved) ? saved : [];
const active = new Map(); // one stroke per finger, so two kids can draw at once
let color = COLORS[4][1];
let size = 16;
let tool = 'brush';
let stamp = 'cat';
let width = 0;
let height = 0;

function strokeStep(op, i) {
  // Piece i of a line: a curve between the midpoints of neighboring points.
  const p = op.p;
  const x = p[i * 2], y = p[i * 2 + 1];
  const paint = op.c === 'rainbow' ? `hsl(${(i * 5) % 360} 88% 55%)` : op.c;
  if (i === 0) {
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.arc(x, y, op.w / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const px = p[i * 2 - 2], py = p[i * 2 - 1];
  ctx.strokeStyle = paint;
  ctx.lineWidth = op.w;
  ctx.beginPath();
  if (i === 1) ctx.moveTo(px, py);
  else ctx.moveTo((p[i * 2 - 4] + px) / 2, (p[i * 2 - 3] + py) / 2);
  ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  ctx.stroke();
}
function finishStroke(op) {
  const n = op.p.length;
  if (n < 4) return;
  ctx.strokeStyle = op.c === 'rainbow' ? `hsl(${((n / 2 - 1) * 5) % 360} 88% 55%)` : op.c;
  ctx.lineWidth = op.w;
  ctx.beginPath();
  ctx.moveTo((op.p[n - 4] + op.p[n - 2]) / 2, (op.p[n - 3] + op.p[n - 1]) / 2);
  ctx.lineTo(op.p[n - 2], op.p[n - 1]);
  ctx.stroke();
}
function blank() {
  ctx.fillStyle = PAPER;
  ctx.fillRect(-width / 2, -height / 2, width, height);
}
function drawOp(op) {
  if (op.k === 'line') {
    for (let i = 0; i < op.p.length / 2; i++) strokeStep(op, i);
    finishStroke(op);
  } else if (op.k === 'stamp' && images[op.s]) {
    ctx.drawImage(images[op.s], op.x - op.z / 2, op.y - op.z / 2, op.z, op.z);
  }
}
const lastClear = () => ops.findLastIndex((op) => op.k === 'clear');
function redraw() {
  blank();
  ops.slice(lastClear() + 1).forEach(drawOp);
}
function fit() {
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const scale = Math.min(devicePixelRatio || 1, 2);
  width = box.width;
  height = box.height;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  redraw();
}

let saveTimer;
function saveNow() {
  clearTimeout(saveTimer);
  save('drawing', ops.slice(lastClear() + 1));
}
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 600);
}
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

function point(e) {
  const box = canvas.getBoundingClientRect();
  return [e.clientX - box.left - width / 2, e.clientY - box.top - height / 2].map((n) => Math.round(n * 10) / 10);
}
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  if (!stampTray.hidden) { showTray(false); return; }
  const [x, y] = point(e);
  if (tool === 'stamp') {
    const op = { k: 'stamp', s: stamp, x, y, z: { 6: 70, 16: 120, 38: 190 }[size] };
    ops.push(op);
    drawOp(op);
    sounds.pop();
    saveSoon();
    return;
  }
  try { canvas.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
  const op = { k: 'line', c: tool === 'eraser' ? PAPER : color, w: tool === 'eraser' ? size * 2 : size, p: [x, y] };
  ops.push(op);
  active.set(e.pointerId, op);
  strokeStep(op, 0);
});
canvas.addEventListener('pointermove', (e) => {
  const op = active.get(e.pointerId);
  if (!op) return;
  const events = e.getCoalescedEvents?.() ?? [];
  for (const each of events.length ? events : [e]) {
    const [x, y] = point(each);
    const n = op.p.length;
    if (Math.hypot(x - op.p[n - 2], y - op.p[n - 1]) < 2) continue;
    op.p.push(x, y);
    strokeStep(op, op.p.length / 2 - 1);
  }
});
for (const type of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(type, (e) => {
    const op = active.get(e.pointerId);
    if (!op) return;
    active.delete(e.pointerId);
    finishStroke(op);
    saveSoon();
  });
}

function press(button, on) { button.setAttribute('aria-pressed', on); }
function showTools() {
  document.querySelectorAll('.size').forEach((b) => press(b, Number(b.dataset.size) === size));
  document.querySelectorAll('.paint').forEach((b) => press(b, tool === 'brush' && b.dataset.color === color));
  stampTray.querySelectorAll('button').forEach((b) => press(b, b.dataset.stamp === stamp));
  press(eraserButton, tool === 'eraser');
  press(stampButton, tool === 'stamp');
  stampButton.innerHTML = svg(tool === 'stamp' ? stamp : 'star');
}
function showTray(open) {
  stampTray.hidden = !open;
  stampButton.setAttribute('aria-expanded', open);
}

for (const [name, value] of COLORS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = value === 'rainbow' ? 'paint rainbow' : 'paint';
  if (value !== 'rainbow') button.style.backgroundColor = value;
  button.dataset.color = value;
  button.setAttribute('aria-label', name);
  button.addEventListener('click', () => { color = value; tool = 'brush'; showTray(false); showTools(); sounds.tap(); });
  document.querySelector('#paints').append(button);
}
for (const name of FRIENDS) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.stamp = name;
  button.setAttribute('aria-label', name);
  button.innerHTML = svg(name);
  button.addEventListener('click', () => { stamp = name; tool = 'stamp'; showTray(false); showTools(); sounds.tap(); });
  stampTray.append(button);
}
document.querySelectorAll('.size').forEach((button) => button.addEventListener('click', () => {
  size = Number(button.dataset.size);
  showTools();
  sounds.tap();
}));
eraserButton.addEventListener('click', () => { tool = 'eraser'; showTray(false); showTools(); sounds.tap(); });
stampButton.addEventListener('click', () => { showTray(stampTray.hidden); sounds.tap(); });
document.querySelector('#undo').addEventListener('click', () => {
  if (active.size || !ops.length) return;
  ops.pop();
  redraw();
  saveSoon();
  sounds.tap();
});
// A new page can be undone too, so a stray tap never loses a picture.
document.querySelector('#page').addEventListener('click', () => {
  if (active.size || !ops.length || ops.at(-1).k === 'clear') return;
  ops.push({ k: 'clear' });
  redraw();
  saveSoon();
  sounds.pop();
});

showTools();
new ResizeObserver(fit).observe(canvas);
