import { loadImages, svg } from '../art.js';
import { load, save, sounds } from '../common.js';
import { reading } from '../how.js';
import { finished, standing, standingText, started } from '../scores.js';
import { theme } from '../theme.js';
import { BULB_POINTS, DAY, GARDENS, Game, LEVELS, RABBIT, SIZE, spot } from './bloom-rules.js';

const ACROSS = 19; // how many squares show along the short side of the screen
const TILE = 24; // pixels for each square in the painted meadow
const RIPPLE = 0.025; // seconds between one square flowering and the next one out
const PULL = 46; // how far a finger can get from where it steers from
const NAMES = { hedgehog: 'You', mole: 'Mole', toad: 'Toad', magpie: 'Magpie' };
const TREAT_WORDS = { dash: 'Quick feet!', rain: 'Rain! Your garden grows', sleepy: 'The others are sleepy!', safe: 'Your seeds are safe!' };
const NEWS = { rabbit: 'A hungry rabbit! Catch it!', bulbs: 'New bulbs have popped up!', gust: 'Whoosh! The wind is behind everyone!', late: 'Last light! Everyone hurries!' };
const WAYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };

const $ = (q) => document.querySelector(q);
const canvas = $('#field');
const ctx = canvas.getContext('2d');
const mapCtx = $('#map').getContext('2d');
const meadow = document.createElement('canvas'); // the ground and flowers, painted once and then only where they change
meadow.width = meadow.height = SIZE * TILE;
const ground = meadow.getContext('2d');
const images = await loadImages([...Object.keys(NAMES), 'bulb', 'pod', 'rabbit']);

let garden = GARDENS[load('bloom-garden', 'meadow')] ? load('bloom-garden', 'meadow') : 'meadow';
let level = LEVELS[load('bloom-level', 'normal')] ? load('bloom-level', 'normal') : 'normal';
let game = new Game(garden, level);
let playing = false;
let moving = false; // the day starts with the first drag
let running = false;
let request = 0;
let last = 0;
let width = 0;
let height = 0;
let waiting = []; // squares about to flower: { i, at }
let bits = [];
let signs = []; // words that float up
let news = { words: '', life: 0 }; // what the whole meadow should know
let gusts = []; // streaks of wind
let clock = 0;
let mapAge = 0;
let eye = { x: 0, y: 0 };
const facing = {};
const keys = new Set();

// The same square always gets the same number from 0 to 1, so flowers don't jump about.
const chance = (i, n) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };

function paintSquare(i) {
  const [cx, cy] = spot(i);
  const x = cx * TILE, y = cy * TILE;
  const who = game.owner[i] && game.walkers[game.owner[i] - 1].kind;
  const box = (color, inset = 0) => { ground.fillStyle = theme(color); ground.fillRect(x + inset, y + inset, TILE - inset * 2, TILE - inset * 2); };
  if (game.ground[i] === 1) { box('river'); if (chance(i, 1) < 0.2) { ground.fillStyle = theme('shallows'); ground.fillRect(x + 4, y + 10, 14, 3); } return; }
  if (game.ground[i] === 2) {
    box('bloom-hedge');
    ground.fillStyle = theme('bloom-hedge-top');
    for (let n = 0; n < 3; n++) { ground.beginPath(); ground.arc(x + 5 + chance(i, n) * 14, y + 5 + chance(i, n + 5) * 12, 5, 0, 7); ground.fill(); }
    return;
  }
  if (!who) {
    box('bloom-grass');
    if (chance(i, 2) < 0.35) { ground.fillStyle = theme('bloom-tuft'); const a = x + 4 + chance(i, 3) * 10, b = y + 8 + chance(i, 4) * 10; ground.beginPath(); ground.moveTo(a, b); ground.lineTo(a + 2, b - 7); ground.lineTo(a + 4, b); ground.lineTo(a + 7, b - 5); ground.lineTo(a + 8, b); ground.fill(); }
    return;
  }
  box(`bloom-${who}-bed`);
  const fx = x + 8 + chance(i, 6) * 8, fy = y + 8 + chance(i, 7) * 8, size = 3 + chance(i, 8) * 1.8;
  const petals = { hedgehog: 6, mole: 4, toad: 5, magpie: 3 }[who], turn = chance(i, 9) * 6;
  ground.fillStyle = theme(`bloom-${who}`);
  for (let n = 0; n < petals; n++) { const a = turn + (n / petals) * Math.PI * 2; ground.beginPath(); ground.arc(fx + Math.cos(a) * size, fy + Math.sin(a) * size, size * 0.8, 0, 7); ground.fill(); }
  ground.fillStyle = theme('linen');
  ground.beginPath(); ground.arc(fx, fy, size * 0.55, 0, 7); ground.fill();
}
function paintAll() { waiting = []; for (let i = 0; i < SIZE * SIZE; i++) paintSquare(i); }

function paintMap() {
  const s = 224 / SIZE;
  mapCtx.fillStyle = theme('bloom-grass');
  mapCtx.fillRect(0, 0, 224, 224);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const color = game.owner[i] ? `bloom-${game.walkers[game.owner[i] - 1].kind}` : ['', 'river', 'bloom-hedge'][game.ground[i]];
    if (color) { const [x, y] = spot(i); mapCtx.fillStyle = theme(color); mapCtx.fillRect(x * s, y * s, s, s); }
  }
  const dot = (x, y, color, r) => { mapCtx.fillStyle = theme(color); mapCtx.beginPath(); mapCtx.arc(x * s, y * s, r, 0, 7); mapCtx.fill(); };
  for (const i of game.pods) dot(...spot(i), 'purple', 7);
  if (game.rabbit) { dot(game.rabbit.x, game.rabbit.y, 'danger', 11); dot(game.rabbit.x, game.rabbit.y, 'linen', 7); }
  for (const w of game.walkers) {
    mapCtx.fillStyle = theme(w === game.me ? 'paper-bright' : 'ink');
    mapCtx.beginPath(); mapCtx.arc(w.x * s, w.y * s, w === game.me ? 9 : 6, 0, 7); mapCtx.fill();
  }
}

function fit() {
  const scale = Math.min(devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  look(1);
  draw();
}
const square = () => Math.max(20, Math.min(width, height) / ACROSS);
// The middle of the picture, in squares. It follows the hedgehog but shows little beyond the fence.
function look(part) {
  const s = square();
  const aim = (v, screen) => { const half = screen / s / 2 - 2; return half * 2 >= SIZE ? SIZE / 2 : Math.min(SIZE - half, Math.max(half, v)); };
  eye.x += (aim(game.me.x, width) - eye.x) * part;
  eye.y += (aim(game.me.y, height) - eye.y) * part;
}

function showTally() {
  const late = game.left <= 15;
  const secs = Math.ceil(game.left);
  $('#count').textContent = game.score(game.me);
  $('#clock').textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  $('#sun i').style.transform = `scaleX(${game.left / DAY})`;
  $('#tally').classList.toggle('late', late);
}
function burst(x, y, color, many) {
  for (let i = 0; i < many; i++) { const a = Math.random() * 7, v = 2 + Math.random() * 5; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7, color }); }
}
const sign = (words, x, y) => signs.push({ words, x, y, life: 1.6 });

function happened({ type, w, cells, from, i, by, was, kind, x: ax, y: ay }) {
  const mine = w === game.me;
  if (type === 'claim') {
    const [x, y] = spot(from);
    for (const c of cells) { const [a, b] = spot(c); waiting.push({ i: c, at: clock + Math.hypot(a - x, b - y) * RIPPLE }); }
    if (!cells.length) paintAll();
    if (mine && cells.length > 2) { sign(`+${cells.length}`, w.x, w.y - 1); sounds.pop(); if (cells.length > 60) sounds.match(); }
  } else if (type === 'bulb') {
    const [x, y] = spot(i);
    burst(x + 0.5, y + 0.5, theme('gold'), 12);
    if (mine) { sign(`Bulb! +${BULB_POINTS}`, x + 0.5, y); sounds.match(); }
  } else if (type === 'eaten') paintSquare(i);
  else if (type === 'surprise') {
    news = { words: NEWS[kind], life: 3 };
    sounds.horn();
  } else if (type === 'treat') {
    burst(w.x, w.y, theme('purple'), 14);
    if (mine) { sign(TREAT_WORDS[kind], w.x, w.y - 1.8); sounds.match(); } else if (kind === 'sleepy') sign(`${NAMES[w.kind]} made you sleepy!`, game.me.x, game.me.y - 1.8);
  } else if (type === 'rabbit') {
    burst(ax, ay, theme('linen'), 14);
    if (mine) { sign(`Shoo! +${RABBIT.points}`, ax, ay - 1); sounds.match(); }
  } else {
    burst(...was, theme(`bloom-${w.kind}`), 16);
    if (mine) { sign(`${NAMES[by.kind]} got your seeds!`, w.x, w.y - 1.4); sounds.oops(); } else if (by === game.me) { sign(`${NAMES[w.kind]} goes home!`, ...was); sounds.drum(); }
  }
}

function step(dt) {
  clock += dt;
  let kx = 0, ky = 0;
  for (const k of keys) if (WAYS[k]) { kx += WAYS[k][0]; ky += WAYS[k][1]; }
  if (kx || ky) { game.steer(kx, ky); moving = true; }
  if (moving) game.step(dt);
  for (const e of game.events) happened(e);
  game.events = [];
  waiting = waiting.filter((w) => {
    if (w.at > clock) return true;
    paintSquare(w.i);
    if (chance(w.i, 11) < 0.25) { const [x, y] = spot(w.i); bits.push({ x: x + 0.5, y: y + 0.5, vx: 0, vy: -1.5, life: 0.5, color: theme('linen') }); }
    return false;
  });
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
  bits = bits.filter((b) => b.life > 0);
  for (const s of signs) { s.y -= dt * 0.9; s.life -= dt; }
  signs = signs.filter((s) => s.life > 0);
  news.life -= dt;
  if (game.gust && Math.random() < dt * 25) gusts.push({ x: -0.3, y: Math.random(), long: 0.1 + Math.random() * 0.15 });
  for (const g of gusts) g.x += dt * 1.6;
  gusts = gusts.filter((g) => g.x < 1.2);
  look(1 - Math.exp(-dt * 7));
  showTally();
  if ((mapAge -= dt) <= 0) { mapAge = 0.25; paintMap(); }
  if (game.over) finish();
}

function draw() {
  const s = square();
  ctx.fillStyle = theme('bloom-edge');
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2 - eye.x * s, height / 2 - eye.y * s);
  ctx.drawImage(meadow, 0, 0, SIZE * s, SIZE * s);
  const pulse = 1 + Math.sin(clock * 4) * 0.08;
  for (const i of game.bulbs) { const [x, y] = spot(i), b = s * 1.3 * pulse; ctx.drawImage(images.bulb, (x + 0.5) * s - b / 2, (y + 0.5) * s - b / 2, b, b); }
  for (const i of game.pods) { const [x, y] = spot(i), b = s * 1.7; ctx.drawImage(images.pod, (x + 0.5) * s - b / 2, (y + 0.3 + Math.sin(clock * 3 + i) * 0.15) * s - b / 2, b, b); }
  for (const w of game.walkers) {
    for (const i of w.trail) {
      const [x, y] = spot(i);
      ctx.fillStyle = theme(`bloom-${w.kind}-bed`);
      ctx.beginPath(); ctx.arc((x + 0.5) * s, (y + 0.5) * s, s * 0.42, 0, 7); ctx.fill();
      ctx.fillStyle = theme(`bloom-${w.kind}`);
      ctx.beginPath(); ctx.arc((x + 0.5) * s, (y + 0.5) * s, s * 0.22, 0, 7); ctx.fill();
      if (w.safe) { ctx.strokeStyle = theme('paper-bright'); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc((x + 0.5) * s, (y + 0.5) * s, s * 0.44, 0, 7); ctx.stroke(); }
    }
  }
  for (const w of [...game.walkers].reverse()) {
    if (Math.abs(w.dx) > 0.2) facing[w.id] = Math.sign(w.dx);
    if (w.dash && Math.random() < 0.4 && running) bits.push({ x: w.x, y: w.y + 0.3, vx: -w.dx * 3, vy: -w.dy * 3, life: 0.4, color: theme('paper-bright') });
    const size = s * 2.5, awake = !w.nap, going = moving && awake && playing;
    ctx.fillStyle = theme('ink', 0.3);
    ctx.beginPath(); ctx.ellipse(w.x * s, (w.y + 0.45) * s, s * 0.9, s * 0.35, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.translate(w.x * s, (w.y - 0.45 - (going ? Math.abs(Math.sin(clock * 11 + w.id)) * 0.18 : 0)) * s);
    ctx.scale(facing[w.id] ?? 1, awake ? 1 : 0.8);
    ctx.globalAlpha = awake ? 1 : 0.6;
    ctx.drawImage(images[w.kind], -size / 2, -size / 2, size, size);
    ctx.restore();
    if (!awake || w.sleepy) { ctx.fillStyle = theme('paper-bright'); ctx.font = `800 ${s}px ${theme('font')}`; ctx.fillText('z', (w.x + 0.8) * s, (w.y - 1.4 - Math.sin(clock * 3) * 0.2) * s); }
  }
  if (game.rabbit) {
    const r = game.rabbit, b = s * 2.1;
    ctx.save(); ctx.translate(r.x * s, (r.y - 0.4 - Math.abs(Math.sin(clock * 9)) * 0.6) * s); ctx.scale(r.dx < 0 ? -1 : 1, 1); ctx.drawImage(images.rabbit, -b / 2, -b / 2, b, b); ctx.restore();
  }
  for (const b of bits) { ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(b.x * s, b.y * s, s * 0.35 * b.life + 1, 0, 7); ctx.fill(); }
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const g of signs) {
    ctx.globalAlpha = Math.min(1, g.life * 2);
    ctx.font = `800 ${Math.max(22, s * 0.8)}px ${theme('font')}`;
    ctx.strokeStyle = theme('ink'); ctx.lineWidth = 6; ctx.strokeText(g.words, g.x * s, g.y * s);
    ctx.fillStyle = theme('paper-bright'); ctx.fillText(g.words, g.x * s, g.y * s);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.restore();
  // The evening comes on slowly.
  const dusk = playing || game.over ? 1 - game.left / DAY : 0;
  if (dusk > 0.02) { ctx.fillStyle = theme('dusk-low', Math.round(dusk * 22) / 100 || 0.01); ctx.fillRect(0, 0, width, height); }
  ctx.fillStyle = theme('paper-bright', 0.45);
  for (const g of gusts) ctx.fillRect(g.x * width, g.y * height, g.long * width, 3);
  const words = playing && !moving ? 'Drag anywhere to walk' : playing && news.life > 0 ? news.words : '';
  if (words) {
    const size = Math.min(30, width / (words.length * 0.6));
    ctx.textAlign = 'center';
    ctx.font = `800 ${size}px ${theme('font')}`;
    ctx.globalAlpha = moving ? Math.min(1, news.life * 2) : 1;
    ctx.strokeStyle = theme('ink'); ctx.lineWidth = 7; ctx.strokeText(words, width / 2, height * 0.24);
    ctx.fillStyle = theme('paper-bright'); ctx.fillText(words, width / 2, height * 0.24);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}

function fresh() {
  game = new Game(garden, level);
  bits = [];
  signs = [];
  gusts = [];
  news.life = 0;
  grip = null;
  moving = false;
  paintAll();
  paintMap();
  look(1);
  draw();
}
function start() {
  started();
  fresh();
  playing = true;
  showTally();
  $('#tally').hidden = $('#map').hidden = false;
  $('#menu').hidden = true;
  sounds.tap();
  run();
}
function showResult() {
  const order = [...game.walkers].sort((a, b) => game.score(b) - game.score(a));
  const won = order[0] === game.me;
  $('#title').textContent = standing()?.newBest ? 'New best!' : won ? 'Your meadow!' : 'Sunset';
  $('#result').textContent = `You grew ${game.me.land} flowers${game.me.bulbs ? ` and found ${game.me.bulbs} ${game.me.bulbs === 1 ? 'bulb' : 'bulbs'}` : ''}.${game.me.rabbits ? ' You shooed the rabbit!' : ''} ${standingText()}`;
  $('#standings').hidden = false;
  $('#parade').hidden = true; // the list shows everyone, and needs the room
  $('#standings').innerHTML = order.map((w) => `<li${w === game.me ? ' class="me"' : ''}><span>${svg(w.kind)}</span>${NAMES[w.kind]}<b>${game.score(w)}</b></li>`).join('');
  $('#play').textContent = 'Play again';
}
function finish() {
  playing = running = false;
  for (const { i } of waiting) paintSquare(i);
  waiting = [];
  finished(`bloom-${level}`, game.score(game.me));
  showResult();
  $('#map').hidden = true;
  $('#menu').hidden = false;
  paintMap();
  sounds.win();
}
document.addEventListener('player', () => { if (!playing && standing()) showResult(); });

function run() {
  if (running || !playing || reading()) return;
  running = true;
  last = performance.now();
  cancelAnimationFrame(request); // never two loops after a quick pause
  request = requestAnimationFrame(frame);
}
function frame(now) {
  if (!running) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); // a slow frame never makes anyone jump
  last = now;
  step(dt);
  draw();
  if (running) request = requestAnimationFrame(frame);
}
const rest = () => { running = false; keys.clear(); grip = null; };

// Dragging steers from where the finger went down, anywhere on the screen. That point follows a finger that goes far,
// so turning around never needs a long way back.
let grip = null;
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); grip = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointermove', (e) => {
  if (grip?.id !== e.pointerId || !playing) return;
  const dx = e.clientX - grip.x, dy = e.clientY - grip.y, far = Math.hypot(dx, dy);
  if (far < 8) return;
  game.steer(dx, dy);
  moving = true;
  if (far > PULL) { grip.x = e.clientX - (dx / far) * PULL; grip.y = e.clientY - (dy / far) * PULL; }
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => { if (grip?.id === e.pointerId) grip = null; });
const key = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
addEventListener('keydown', (e) => { if (playing && WAYS[key(e)]) { e.preventDefault(); keys.add(key(e)); } });
addEventListener('keyup', (e) => keys.delete(key(e)));
addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); else run(); });
document.addEventListener('how', () => { if (reading()) rest(); else run(); });

function pickers(where, list, chosen, choose) {
  $(where).replaceChildren(...Object.entries(list).map(([id, { name }]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.setAttribute('aria-pressed', id === chosen);
    b.addEventListener('click', () => { choose(id); sounds.tap(); showChoices(); });
    return b;
  }));
}
function showChoices() {
  pickers('#gardens', GARDENS, garden, (id) => { garden = id; save('bloom-garden', id); });
  pickers('#levels', LEVELS, level, (id) => { level = id; save('bloom-level', id); });
  $('[data-who]').dataset.board = `bloom-${level}`;
}
$('#play').addEventListener('click', start);
$('#parade').innerHTML = Object.keys(NAMES).map((n) => `<span>${svg(n)}</span>`).join('');
showChoices();
fresh();
new ResizeObserver(fit).observe(canvas);
if (location.hostname === 'localhost') window.bloom = { get game() { return game; }, get running() { return running; } }; // for tests
