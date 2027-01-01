import { FRIENDS, loadImages, svg } from '../art.js';
import { load, save, sounds } from '../common.js';
import { PAGES, SECTIONS, pageSvg } from './draw-pages.js';
import { SIZE, findShapes, shapeAt } from './draw-fill.js';

const PAPER = '#ffffff';
const COLORS = [
  ['Red', '#e4472e'], ['Orange', '#ff9a2e'], ['Yellow', '#ffd400'], ['Green', '#3f9a4a'], ['Blue', '#2f8fdc'],
  ['Purple', '#8a4fc9'], ['Pink', '#f27bb0'], ['Brown', '#80542f'], ['Black', '#1f1b2e'], ['Rainbow', 'rainbow'],
];

const canvas = document.querySelector('#paper');
const screen = canvas.getContext('2d');
let ctx = screen; // pictures in the page picker borrow it
const stampTray = document.querySelector('#stamps');
const stampButton = document.querySelector('#stamp');
const lines = document.querySelector('#lines');
const picker = document.querySelector('#picker');
const fillButton = document.querySelector('#fill');
const eraserButton = document.querySelector('#eraser');
const images = await loadImages([...FRIENDS, 'pear']);

// The picture is a list of things drawn, so undo and turning the iPad just
// draw it again. Positions are measured from the middle of the paper.
const opsFor = (id) => { const saved = load(id ? `coloring-${id}` : 'drawing', []); return Array.isArray(saved) ? saved : []; };
// The coloring page on the paper, or null for blank paper. A page is always SIZE across, however big it looks.
let page = PAGES.some(([id]) => id === load('coloring', null)) ? load('coloring', null) : null;
let ops = opsFor(page);
let sheet = page && await openSheet(page); // the page's shapes, and its lines as a picture
let unit = 1; // how many screen pixels one step on the paper is
const active = new Map(); // one stroke per finger, so two kids can draw at once
let color = COLORS[4][1];
let size = 16;
let tool = page ? 'fill' : 'brush';
let painter = tool; // brush or fill, whichever a color goes back to after the eraser or a stamp
let stamp = 'cat';
let width = 0;
let height = 0;

function smallCanvas(w, h) {
  const node = document.createElement('canvas');
  node.width = w;
  node.height = h;
  return node;
}
// Loads a page and, unless told not to, finds its shapes. Only the page in use is kept, because this takes a few megabytes.
async function openSheet(id, shapes = true) {
  const img = new Image();
  await new Promise((resolve) => { img.onload = img.onerror = resolve; img.src = 'data:image/svg+xml,' + encodeURIComponent(pageSvg(id)); });
  if (!shapes) return { img };
  const pad = smallCanvas(SIZE, SIZE);
  const g = pad.getContext('2d', { willReadFrequently: true });
  g.fillStyle = PAPER;
  g.fillRect(0, 0, SIZE, SIZE);
  g.drawImage(img, 0, 0, SIZE, SIZE);
  return { img, masks: new Map(), ...findShapes(g.getImageData(0, 0, SIZE, SIZE).data) };
}
// One shape cut out in one color, ready to lay on the page.
function cutOut(from, n, paint) {
  const { x, y, w, h } = from.shapes[n];
  let mask = from.masks.get(n);
  if (!mask) {
    mask = smallCanvas(w, h);
    const g = mask.getContext('2d');
    const data = g.createImageData(w, h);
    for (let row = 0; row < h; row++) for (let col = 0; col < w; col++) if (from.map[(y + row) * SIZE + x + col] === n) data.data[(row * w + col) * 4 + 3] = 255;
    g.putImageData(data, 0, 0);
    from.masks.set(n, mask);
  }
  const g = mask.getContext('2d');
  g.globalCompositeOperation = 'source-in'; // keeps the shape, changes its color
  if (paint === 'rainbow') {
    g.fillStyle = g.createLinearGradient(0, 0, w, h);
    for (let i = 0; i <= 12; i++) g.fillStyle.addColorStop(i / 12, `hsl(${i * 30} 88% 55%)`);
  } else g.fillStyle = paint;
  g.fillRect(0, 0, w, h);
  return mask;
}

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
function drawOp(op, from = sheet) {
  if (op.k === 'line') {
    for (let i = 0; i < op.p.length / 2; i++) strokeStep(op, i);
    finishStroke(op);
  } else if (op.k === 'stamp' && images[op.s]) {
    ctx.drawImage(images[op.s], op.x - op.z / 2, op.y - op.z / 2, op.z, op.z);
  } else if (op.k === 'fill' && from) {
    const n = shapeAt(from, op.x + SIZE / 2, op.y + SIZE / 2);
    if (n) ctx.drawImage(cutOut(from, n, op.c), from.shapes[n].x - SIZE / 2, from.shapes[n].y - SIZE / 2);
  }
}
const lastClear = () => ops.findLastIndex((op) => op.k === 'clear');
function redraw() {
  blank();
  ops.slice(lastClear() + 1).forEach((op) => drawOp(op));
}
function fit() {
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const scale = Math.min(devicePixelRatio || 1, 2);
  unit = page ? box.width / SIZE : 1;
  width = box.width / unit;
  height = box.height / unit;
  canvas.width = Math.round(box.width * scale);
  canvas.height = Math.round(box.height * scale);
  ctx.setTransform(scale * unit, 0, 0, scale * unit, canvas.width / 2, canvas.height / 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (page) drawLines();
  redraw();
}
// The page's lines go on a canvas of their own, on top. White becomes see-through, so the paint below shows.
function drawLines() {
  const w = lines.width = canvas.width, h = lines.height = canvas.height;
  const g = lines.getContext('2d', { willReadFrequently: true });
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  g.drawImage(sheet.img, 0, 0, w, h);
  const picture = g.getImageData(0, 0, w, h), d = picture.data;
  const ink = 0x1f; // the red in the lines' color, which is as dark as it gets
  for (let i = 0; i < d.length; i += 4) {
    d[i + 3] = Math.min(255, (255 - d[i]) * 255 / (255 - ink));
    d[i] = ink; d[i + 1] = 0x1b; d[i + 2] = 0x2e;
  }
  g.putImageData(picture, 0, 0);
}

let saveTimer;
function saveNow() {
  clearTimeout(saveTimer);
  save(page ? `coloring-${page}` : 'drawing', ops.slice(lastClear() + 1));
}
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 600);
}
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

function point(e) {
  const box = canvas.getBoundingClientRect();
  // Whole numbers are fine enough for a coloring page, and keep its save small: there can be one for every page.
  const fine = page ? 1 : 10;
  return [(e.clientX - box.left) / unit - width / 2, (e.clientY - box.top) / unit - height / 2].map((n) => Math.round(n * fine) / fine);
}
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  e.preventDefault();
  if (!stampTray.hidden) { showTray(false); return; }
  const [x, y] = point(e);
  if (tool === 'fill') {
    const n = shapeAt(sheet, x + SIZE / 2, y + SIZE / 2);
    if (!n) return;
    const last = ops.at(-1); // a second tap on the same shape would only make undo seem broken
    if (last?.k === 'fill' && last.c === color && shapeAt(sheet, last.x + SIZE / 2, last.y + SIZE / 2) === n) return;
    const op = { k: 'fill', c: color, x, y };
    ops.push(op);
    drawOp(op);
    sounds.pop();
    saveSoon();
    return;
  }
  if (tool === 'stamp') {
    const op = { k: 'stamp', s: stamp, x, y, z: Math.round({ 6: 70, 16: 120, 38: 190 }[size] / unit) };
    ops.push(op);
    drawOp(op);
    sounds.pop();
    saveSoon();
    return;
  }
  try { canvas.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
  const op = { k: 'line', c: tool === 'eraser' ? PAPER : color, w: Math.round((tool === 'eraser' ? size * 2 : size) / unit), p: [x, y] };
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
    if (Math.hypot(x - op.p[n - 2], y - op.p[n - 1]) < (page ? 4 : 2)) continue;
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
  document.querySelectorAll('.size').forEach((b) => press(b, tool !== 'fill' && Number(b.dataset.size) === size));
  document.querySelectorAll('.paint').forEach((b) => press(b, tool === painter && b.dataset.color === color));
  stampTray.querySelectorAll('button').forEach((b) => press(b, b.dataset.stamp === stamp));
  press(eraserButton, tool === 'eraser');
  press(fillButton, tool === 'fill');
  fillButton.hidden = !page;
  document.querySelector('#page').setAttribute('aria-label', page ? 'Start this page over' : 'New page');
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
  button.addEventListener('click', () => { color = value; tool = painter; showTray(false); showTools(); sounds.tap(); });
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
  if (tool === 'fill') tool = painter = 'brush';
  showTools();
  sounds.tap();
}));
fillButton.addEventListener('click', () => { tool = painter = 'fill'; showTray(false); showTools(); sounds.tap(); });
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

// Puts the page's lines on the paper, or takes them off.
function showSheet() {
  document.body.classList.toggle('coloring', !!page);
  lines.hidden = !page;
  if (!page) lines.width = lines.height = 0; // frees its memory
  showTools();
  fit();
}
async function turnTo(id) {
  picker.hidden = true;
  if (id === page) return;
  const next = id && await openSheet(id);
  saveNow();
  active.clear();
  page = id;
  sheet = next;
  ops = opsFor(id);
  save('coloring', id);
  tool = painter = id ? 'fill' : 'brush';
  showSheet();
}

let opened = 0; // the picker's pictures stop loading when it's closed or opened again
async function openPicker(section = Math.max(0, SECTIONS.findIndex(([, pages]) => pages.some(([id]) => id === page)))) {
  const now = ++opened;
  saveNow();
  const box = document.createElement('div');
  box.className = 'paper';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Coloring pages');
  box.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><h2>Pick a page</h2><div class="tabs"></div><div class="pick"></div>';
  box.querySelector('.x').addEventListener('click', () => { picker.hidden = true; sounds.tap(); });
  SECTIONS.forEach(([name], i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.textContent = name;
    press(tab, i === section);
    tab.addEventListener('click', () => { sounds.tap(); openPicker(i); });
    box.querySelector('.tabs').append(tab);
  });
  const pads = [...(section ? [] : [[null, 'Blank paper']]), ...SECTIONS[section][1]].map(([id, name]) => {
    const button = document.createElement('button');
    const pad = document.createElement('canvas');
    pad.width = pad.height = 300;
    button.type = 'button';
    button.append(pad, name);
    press(button, id === page);
    button.addEventListener('click', () => { sounds.tap(); turnTo(id); });
    box.querySelector('.pick').append(button);
    return [id, pad];
  });
  picker.replaceChildren(box);
  picker.hidden = false;
  for (const [id, pad] of pads) {
    const from = id === page ? sheet : id && await openSheet(id, opsFor(id).some((op) => op.k === 'fill'));
    if (now !== opened || picker.hidden) return;
    preview(id, pad, from);
  }
}
// A small picture of a page the way it was left.
function preview(id, pad, from) {
  const seen = id ? SIZE : Math.max(width, height, 700);
  ctx = pad.getContext('2d');
  ctx.setTransform(pad.width / seen, 0, 0, pad.width / seen, pad.width / 2, pad.width / 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const op of opsFor(id)) drawOp(op, from);
  if (id) { ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(from.img, -SIZE / 2, -SIZE / 2, SIZE, SIZE); }
  ctx = screen;
}
document.querySelector('#pages').addEventListener('click', () => { if (active.size) return; showTray(false); sounds.tap(); openPicker(); });
picker.addEventListener('click', (e) => { if (e.target === picker) picker.hidden = true; });
addEventListener('keydown', (e) => { if (e.key === 'Escape') picker.hidden = true; });

showSheet();
new ResizeObserver(fit).observe(canvas);
