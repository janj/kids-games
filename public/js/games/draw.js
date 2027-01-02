import { FRIENDS, loadImages, svg } from '../art.js';
import { load, save, sounds } from '../common.js';
import { PAGES, SECTIONS, pageSvg } from './draw-pages.js';
import { SIZE, SPECK, findShapes, shapeAt } from './draw-fill.js';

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
const desk = document.querySelector('.desk');
const zoomBar = document.querySelector('#zoom');
const moveButton = document.querySelector('#move');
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

// Zooming a coloring page only changes the view: how much bigger it looks, and which spot of the page is in the middle.
const CLOSEST = 6;
const WHOLE = { z: 1, x: 0, y: 0 };
let view = { ...WHOLE };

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
  return { img, dotty: pageSvg(id).includes('<image'), masks: new Map(), ...findShapes(g.getImageData(0, 0, SIZE, SIZE).data) };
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
// `least` is only there if the tap was made zoomed in.
const shapeOf = (op, from = sheet) => shapeAt(from, op.x + SIZE / 2, op.y + SIZE / 2, op.least);
function drawOp(op, from = sheet) {
  if (op.k === 'line') {
    for (let i = 0; i < op.p.length / 2; i++) strokeStep(op, i);
    finishStroke(op);
  } else if (op.k === 'stamp' && images[op.s]) {
    ctx.drawImage(images[op.s], op.x - op.z / 2, op.y - op.z / 2, op.z, op.z);
  } else if (op.k === 'fill' && from) {
    const n = shapeOf(op, from);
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
  ctx.lineCap = ctx.lineJoin = 'round';
  show();
}
// Draws everything afresh for the view, so that it's sharp however close it is.
function show() {
  cancelAnimationFrame(frame);
  frame = 0;
  if (before) for (const old of [...before.near, ...before.whole ?? []]) old.width = 0; // frees its memory right away
  before = null;
  clearTimeout(wheelTimer);
  if (view.z < 1.05) view = { ...WHOLE };
  keepInside();
  const scale = canvas.width / width * view.z;
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2 - view.x * scale, canvas.height / 2 - view.y * scale);
  if (page) drawLines();
  redraw();
  showZoom();
}
// The page's lines go on a canvas of their own, on top. White becomes see-through, so the paint below shows.
function drawLines(on = lines, w = canvas.width, h = canvas.height, { z, x, y } = view) {
  on.width = w;
  on.height = h;
  const g = on.getContext('2d', { willReadFrequently: true });
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  // Art made of dots has steps along its edges, which show up close. Laying it down four times, a little apart, evens them out.
  const apart = sheet.dotty && z > 1 ? 0.25 * w * z / SIZE : 0;
  (apart ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, 0]]).forEach(([dx, dy], i) => {
    g.globalAlpha = 1 / (i + 1);
    g.drawImage(sheet.img, w / 2 - (x / SIZE + 0.5) * w * z + dx * apart, h / 2 - (y / SIZE + 0.5) * h * z + dy * apart, w * z, h * z);
  });
  const picture = g.getImageData(0, 0, w, h), d = picture.data;
  const ink = 0x1f; // the red in the lines' color, which is as dark as it gets
  // Art made of dots goes soft when it's enlarged. More contrast makes its edges sharp again.
  const sharper = sheet.dotty ? Math.max(1, w * z / SIZE) : 1;
  for (let i = 0; i < d.length; i += 4) {
    d[i + 3] = ((255 - d[i]) * 255 / (255 - ink) - 127.5) * sharper + 127.5; // rounded, and kept from 0 to 255
    d[i] = ink; d[i + 1] = 0x1b; d[i + 2] = 0x2e;
  }
  g.putImageData(picture, 0, 0);
}

// While the view moves, pictures of the page are moved instead, because drawing everything again would be too slow:
// what was on the paper, and under it the whole page, for the parts that weren't.
let before = null;
let frame = 0;
let wheelTimer;
function copy(from) {
  const to = smallCanvas(from.width, from.height);
  to.getContext('2d').drawImage(from, 0, 0);
  return to;
}
function remember() {
  before = { ...view, near: [copy(canvas), copy(lines)] };
  if (view.z === 1) return;
  const paint = smallCanvas(SIZE, SIZE), ink = smallCanvas(SIZE, SIZE);
  ctx = paint.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, SIZE / 2, SIZE / 2);
  ctx.lineCap = ctx.lineJoin = 'round';
  redraw();
  ctx = screen;
  drawLines(ink, SIZE, SIZE, WHOLE);
  before.whole = [paint, ink];
}
function showMoving() {
  frame = 0;
  [canvas, lines].forEach((node, i) => {
    const g = node.getContext('2d');
    const w = node.width, h = node.height;
    // Where a picture goes that showed the page from (x, y) in the middle, z times as big.
    const lay = (picture, { z, x, y }) => {
      const s = view.z / z, at = [w / 2 + (x - view.x) * view.z * w / SIZE - w * s / 2, h / 2 + (y - view.y) * view.z * h / SIZE - h * s / 2, w * s, h * s];
      g.clearRect(...at);
      g.drawImage(picture, ...at);
    };
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    if (before.whole) lay(before.whole[i], WHOLE);
    lay(before.near[i], before);
    g.restore();
  });
}
function keepInside() {
  view.z = Math.min(CLOSEST, Math.max(1, view.z));
  const edge = (1 - 1 / view.z) / 2;
  view.x = Math.min(width * edge, Math.max(-width * edge, view.x));
  view.y = Math.min(height * edge, Math.max(-height * edge, view.y));
}
// Moves what is at one place on the screen to another, and zooms around it.
function shift(from, to, times = 1) {
  if (!before) remember();
  const [x, y] = place(...from);
  view.z = Math.min(CLOSEST, Math.max(1, view.z * times));
  const [nx, ny] = place(...to);
  view.x += x - nx;
  view.y += y - ny;
  keepInside();
  frame ||= requestAnimationFrame(showMoving);
}
// The view has stopped moving.
function settle() { if (before) show(); }
function zoomTo(next) {
  if (busy()) return;
  view = { ...view, ...next };
  show();
  sounds.tap();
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

// Where a place on the screen is on the paper.
function place(clientX, clientY) {
  const box = canvas.getBoundingClientRect();
  return [((clientX - box.left) / unit - width / 2) / view.z + view.x, ((clientY - box.top) / unit - height / 2) / view.z + view.y];
}
// Whole numbers are fine enough for a coloring page, and keep its save small: there can be one for every page. Zoomed in, they aren't.
const round = (n) => { const fine = page && view.z === 1 ? 1 : 10; return Math.round(n * fine) / fine; };
const point = (e) => place(e.clientX, e.clientY).map(round);
// Brushes and stamps stay the same size on the screen, so zooming in makes them finer on the page.
const sized = (n) => round(n / unit / view.z);

function tapAt(x, y) {
  if (tool === 'fill') {
    const op = { k: 'fill', c: color, x, y };
    if (view.z >= 2) op.least = SPECK; // close enough to aim at the smallest shapes
    const n = shapeOf(op);
    if (!n) return;
    const last = ops.at(-1); // a second tap on the same shape would only make undo seem broken
    if (last?.k === 'fill' && last.c === color && shapeOf(last) === n) return;
    ops.push(op);
    drawOp(op);
    sounds.pop();
    saveSoon();
    return;
  }
  if (tool === 'stamp') {
    const op = { k: 'stamp', s: stamp, x, y, z: sized({ 6: 70, 16: 120, 38: 190 }[size]) };
    ops.push(op);
    drawOp(op);
    sounds.pop();
    saveSoon();
  }
}

// On a coloring page, two fingers zoom and move it. Two people can still draw at once, so a second finger only counts as
// part of a pinch if the first has just landed, or has hardly moved. Fills and stamps wait until the finger lifts, and the
// start of a line is taken back, so a pinch leaves nothing behind.
const JUST = 250; // milliseconds
const HARDLY = 12; // pixels
const fingers = new Map(); // what is touching, and could still turn out to be half of a pinch
const moving = new Map(); // the fingers that are moving the page
const busy = () => active.size > 0 || moving.size > 0 || [...fingers.values()].some((f) => f.tap);
const mightPinch = (f, now) => f.touch && (f.tap || now - f.time < JUST || (f.line && f.far < HARDLY));
function startMoving(id, other) {
  const { line } = fingers.get(other);
  if (line) {
    ops.splice(ops.indexOf(line), 1);
    active.delete(other);
    redraw();
    saveSoon();
  }
  // Anyone else's line ends here, because the page is about to move under it.
  for (const op of active.values()) { finishStroke(op); saveSoon(); }
  active.clear();
  for (const each of [other, id]) moving.set(each, fingers.get(each));
  fingers.clear();
}
// The middle of the fingers, and how far apart they are.
function grip() {
  const [a, b = a] = [...moving.values()].map((f) => f.at);
  return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], Math.hypot(a[0] - b[0], a[1] - b[1])];
}
function letGo(e) {
  if (moving.delete(e.pointerId)) { if (!moving.size) settle(); return; }
  const finger = fingers.get(e.pointerId);
  fingers.delete(e.pointerId);
  if (finger?.tap && e.type === 'pointerup') tapAt(...finger.tap);
}

// Leaving the app in the middle of a touch can mean never hearing that it ended.
document.addEventListener('visibilitychange', () => { if (document.hidden) { fingers.clear(); moving.clear(); settle(); } });

desk.addEventListener('pointerdown', (e) => {
  if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('button')) return;
  const onPaper = e.target === canvas;
  if (!onPaper && !page) return;
  e.preventDefault();
  if (onPaper && !stampTray.hidden) { showTray(false); return; }
  try { e.target.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
  const finger = { touch: e.pointerType === 'touch', at: [e.clientX, e.clientY], from: [e.clientX, e.clientY], far: 0, time: e.timeStamp };
  if (page) {
    if (moving.size) { if (moving.size < 2) moving.set(e.pointerId, finger); return; }
    settle(); // the wheel may still be moving the page
    fingers.set(e.pointerId, finger);
    const other = finger.touch && [...fingers.keys()].find((id) => id !== e.pointerId && mightPinch(fingers.get(id), e.timeStamp));
    if (other || other === 0) { startMoving(e.pointerId, other); return; }
    if (tool === 'move') { fingers.delete(e.pointerId); moving.set(e.pointerId, finger); return; }
  }
  if (!onPaper) return;
  const [x, y] = point(e);
  if (tool === 'fill' || tool === 'stamp') {
    if (page) finger.tap = [x, y];
    else tapAt(x, y);
    return;
  }
  const op = { k: 'line', c: tool === 'eraser' ? PAPER : color, w: sized(tool === 'eraser' ? size * 2 : size), p: [x, y] };
  finger.line = op;
  ops.push(op);
  active.set(e.pointerId, op);
  strokeStep(op, 0);
});
desk.addEventListener('pointermove', (e) => {
  const finger = moving.get(e.pointerId) ?? fingers.get(e.pointerId);
  if (moving.has(e.pointerId)) {
    const [from, apart] = grip();
    finger.at = [e.clientX, e.clientY];
    const [to, now] = grip();
    if (moving.size === 2 || tool === 'move') shift(from, to, apart && now ? now / apart : 1);
    return;
  }
  if (finger) finger.far = Math.max(finger.far, Math.hypot(e.clientX - finger.from[0], e.clientY - finger.from[1]));
  const op = active.get(e.pointerId);
  if (!op) return;
  const events = e.getCoalescedEvents?.() ?? [];
  for (const each of events.length ? events : [e]) {
    const [x, y] = point(each);
    const n = op.p.length;
    if (Math.hypot(x - op.p[n - 2], y - op.p[n - 1]) < (page ? 4 / view.z : 2)) continue;
    op.p.push(x, y);
    strokeStep(op, op.p.length / 2 - 1);
  }
});
for (const type of ['pointerup', 'pointercancel']) {
  desk.addEventListener(type, (e) => {
    letGo(e);
    const op = active.get(e.pointerId);
    if (!op) return;
    active.delete(e.pointerId);
    finishStroke(op);
    saveSoon();
  });
}

// A mouse wheel or two fingers on a trackpad move the page. With Control, which is also what a trackpad's pinch sends, they zoom.
desk.addEventListener('wheel', (e) => {
  if (!page) return;
  e.preventDefault();
  if (busy() || (!e.ctrlKey && view.z === 1)) return;
  const step = e.deltaMode ? 30 : 1, at = [e.clientX, e.clientY];
  if (e.ctrlKey) shift(at, at, Math.exp(Math.max(-60, Math.min(60, -e.deltaY * step)) / 100));
  else shift(at, [at[0] - e.deltaX * step, at[1] - e.deltaY * step]);
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(settle, 150);
}, { passive: false });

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
  press(moveButton, tool === 'move');
  document.body.classList.toggle('moving', tool === 'move');
}
let toolBefore; // what to go back to after moving the page
function showZoom() {
  const whole = view.z === 1;
  canvas.dataset.zoom = view.z;
  for (const id of ['whole', 'move', 'farther']) document.querySelector(`#${id}`).disabled = whole;
  document.querySelector('#closer').disabled = view.z === CLOSEST;
  if (whole && tool === 'move') { tool = toolBefore; showTools(); }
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
  if (tool === 'fill' || tool === 'move') tool = painter = 'brush';
  showTools();
  sounds.tap();
}));
fillButton.addEventListener('click', () => { tool = painter = 'fill'; showTray(false); showTools(); sounds.tap(); });
eraserButton.addEventListener('click', () => { tool = 'eraser'; showTray(false); showTools(); sounds.tap(); });
stampButton.addEventListener('click', () => { showTray(stampTray.hidden); sounds.tap(); });
document.querySelector('#closer').addEventListener('click', () => zoomTo({ z: view.z * 2 }));
document.querySelector('#farther').addEventListener('click', () => zoomTo({ z: view.z / 2 }));
document.querySelector('#whole').addEventListener('click', () => zoomTo(WHOLE));
moveButton.addEventListener('click', () => {
  if (tool === 'move') tool = toolBefore;
  else { toolBefore = tool; tool = 'move'; }
  showTray(false);
  showTools();
  sounds.tap();
});
document.querySelector('#undo').addEventListener('click', () => {
  if (busy() || !ops.length) return;
  settle();
  ops.pop();
  redraw();
  saveSoon();
  sounds.tap();
});
// A new page can be undone too, so a stray tap never loses a picture.
document.querySelector('#page').addEventListener('click', () => {
  if (busy() || !ops.length || ops.at(-1).k === 'clear') return;
  settle();
  ops.push({ k: 'clear' });
  redraw();
  saveSoon();
  sounds.pop();
});

// Puts the page's lines on the paper, or takes them off.
function showSheet() {
  document.body.classList.toggle('coloring', !!page);
  lines.hidden = zoomBar.hidden = !page;
  if (!page) lines.width = lines.height = 0; // frees its memory
  showTools();
  fit();
}
async function turnTo(id) {
  picker.hidden = true;
  if (id === page) return;
  const next = id && await openSheet(id);
  saveNow();
  for (const each of [active, fingers, moving]) each.clear();
  view = { ...WHOLE };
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
document.querySelector('#pages').addEventListener('click', () => { if (busy()) return; showTray(false); sounds.tap(); openPicker(); });
picker.addEventListener('click', (e) => { if (e.target === picker) picker.hidden = true; });
addEventListener('keydown', (e) => { if (e.key === 'Escape') picker.hidden = true; });

showSheet();
new ResizeObserver(fit).observe(canvas);
