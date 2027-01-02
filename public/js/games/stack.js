import { load, save, sounds } from '../common.js';
import { remember } from '../errors.js';
import { reading } from '../how.js';
import { finished, standing, standingText, started } from '../scores.js';
import { COLS, FASTEST_START, HIDDEN, KINDS, ROWS, cells, newGame } from './stack-rules.js';
import { theme } from '../theme.js';

const $ = (id) => document.getElementById(id);
const board = $('board');
const ctx = board.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let game = null;
let paused = false;
let unit = 20; // one square, in pixels
let left = 0;
let top = 0;
let request = 0;
let last = 0;
let failed = 0; // frames in a row that went wrong
let cheer = null; // the words over the board after a clear

function sharp(canvas) {
  const scale = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  return [c, w, h];
}
function square(c, x, y, s, kind, alpha = 1) {
  const pad = s * 0.04, r = s * 0.16;
  c.globalAlpha = alpha;
  c.fillStyle = theme(`piece-${kind}`);
  c.beginPath(); c.roundRect(x + pad, y + pad, s - pad * 2, s - pad * 2, r); c.fill();
  c.fillStyle = theme('ink', 0.22);
  c.beginPath(); c.roundRect(x + pad, y + s * 0.74, s - pad * 2, s * 0.22, [0, 0, r, r]); c.fill();
  c.fillStyle = theme('paper-bright', 0.3);
  c.beginPath(); c.roundRect(x + s * 0.18, y + s * 0.17, s * 0.64, s * 0.1, s * 0.05); c.fill();
  c.globalAlpha = 1;
}
function preview(canvas, kinds, alpha = 1) {
  const [c, w, h] = sharp(canvas);
  const s = Math.min(w / 4.6, h / (kinds.length * 3));
  kinds.forEach((kind, i) => {
    const at = cells({ kind, turn: 0, x: 0, y: 0 });
    const xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
    const x0 = w / 2 - ((Math.min(...xs) + Math.max(...xs) + 1) / 2) * s;
    const y0 = (h / kinds.length) * (i + 0.5) - ((Math.min(...ys) + Math.max(...ys) + 1) / 2) * s;
    for (const [x, y] of at) square(c, x0 + x * s, y0 + y * s, s, kind, alpha);
  });
}
let shown = '';
function panels() {
  if (!game) return;
  $('score').textContent = game.score.toLocaleString('en-US');
  $('lines').textContent = game.lines;
  $('level').textContent = game.speedsUp ? game.level : 'Relaxed';
  $('togo').hidden = !game.speedsUp;
  $('togo').textContent = `${game.toGo()} ${game.toGo() === 1 ? 'line' : 'lines'} to go`;
  const now = [game.count, game.held, game.mayHold].join();
  if (now === shown) return;
  shown = now;
  preview($('next'), game.next.slice(0, 3));
  preview($('held'), game.held ? [game.held] : [], game.mayHold ? 1 : 0.4);
}

// Each level has its own color behind the pieces, and after the last they come around again.
const GROUNDS = 6;
const ground = () => `stack-${game ? ((game.level - 1) % GROUNDS) + 1 : 1}`;
function draw() {
  const w = board.clientWidth, h = board.clientHeight;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = theme(ground(), 0.88);
  ctx.beginPath(); ctx.roundRect(left - 6, top - 6, COLS * unit + 12, ROWS * unit + 12, 12); ctx.fill();
  if (cheer?.level) { // a new level lights up the edge
    ctx.globalAlpha = 1 - cheer.t / CHEER;
    ctx.strokeStyle = theme('lamplight');
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(left - 3, top - 3, COLS * unit + 6, ROWS * unit + 6, 10); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = theme('ridge-1', 0.4);
  for (let y = 1; y < ROWS; y++) for (let x = 1; x < COLS; x++) ctx.fillRect(left + x * unit - 1, top + y * unit - 1, 2, 2);
  if (!game) return;
  const at = (x, y) => [left + x * unit, top + (y - HIDDEN) * unit];
  game.grid.forEach((row, y) => {
    if (y < HIDDEN) return;
    const going = game.clearing?.rows.includes(y);
    row.forEach((kind, x) => { if (kind) square(ctx, ...at(x, y), unit, kind, game.over ? 0.45 : 1); });
    if (going) {
      // The finished row lights up and closes toward the middle.
      const t = calm ? 0.5 : game.clearing.t;
      ctx.fillStyle = theme('lamplight');
      ctx.fillRect(left + (COLS * unit * t) / 2, top + (y - HIDDEN) * unit, COLS * unit * (1 - t), unit);
      ctx.fillStyle = theme(ground());
      ctx.fillRect(left, top + (y - HIDDEN) * unit, (COLS * unit * t) / 2, unit);
      ctx.fillRect(left + COLS * unit * (1 - t / 2), top + (y - HIDDEN) * unit, (COLS * unit * t) / 2, unit);
    }
  });
  drawPiece(at);
  drawCheer();
}
function drawPiece(at) {
  if (!game.piece) return;
  ctx.lineWidth = 2;
  ctx.strokeStyle = theme(`piece-${game.piece.kind}`);
  for (const [x, y] of cells(game.landing())) if (y >= HIDDEN) { const [px, py] = at(x, y); ctx.beginPath(); ctx.roundRect(px + 3, py + 3, unit - 6, unit - 6, unit * 0.14); ctx.stroke(); }
  for (const [x, y] of cells(game.piece)) if (y >= HIDDEN) square(ctx, ...at(x, y), unit, game.piece.kind);
}
// What the last clear earned and why, floating up from where it happened.
const CHEER = 1.6; // seconds
function cheerFor(bonus, y) {
  const { rows, twist, again, combo, empty, points, level } = bonus;
  const words = [
    empty && 'All clear!',
    twist && 'Twist!',
    rows > 1 && `${rows} rows!`,
    again && 'Back to back!',
    combo > 1 && `Combo ${combo}`,
    level && `Level ${level}`,
  ].filter(Boolean);
  return { words, points: `+${points.toLocaleString('en-US')}`, y, t: 0, level };
}
function drawCheer() {
  if (!cheer) return;
  const lines = [...cheer.words.map((text) => [text, unit * 1.05, 'paper-bright']), [cheer.points, unit * 1.5, 'lamplight']];
  const tall = lines.reduce((sum, [, size]) => sum + size * 1.1, 0);
  const rise = calm ? 0 : cheer.t * unit * 1.5;
  let y = top + Math.max(unit * 2, Math.min((cheer.y - HIDDEN) * unit, ROWS * unit - tall) - rise);
  ctx.save();
  ctx.globalAlpha = Math.min(1, (CHEER - cheer.t) / 0.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = theme('ink');
  for (const [text, size, color] of lines) {
    ctx.font = `800 ${size}px ${getComputedStyle(document.documentElement).getPropertyValue('--display')}`;
    ctx.lineWidth = size * 0.28;
    ctx.fillStyle = theme(color);
    ctx.strokeText(text, left + (COLS * unit) / 2, y, COLS * unit);
    ctx.fillText(text, left + (COLS * unit) / 2, y, COLS * unit);
    y += size * 1.1;
  }
  ctx.restore();
}
function fit() {
  const [, w, h] = sharp(board);
  unit = Math.max(1, Math.floor(Math.min((w - 12) / COLS, (h - 12) / ROWS)));
  left = Math.round((w - unit * COLS) / 2);
  top = Math.round((h - unit * ROWS) / 2);
  shown = '';
  panels();
  draw();
}

function heard(what) {
  if (what === 'twist' || what === 'clear' || what === 'four') cheer = cheerFor(game.bonus, game.clearing?.rows[0] ?? ROWS / 2);
  if (what === 'lock') sounds.tap();
  else if (what === 'clear' && game.bonus.empty) sounds.win();
  else if (what === 'clear' || what === 'twist') sounds.match();
  else if (what === 'four') sounds.win();
  else if (what === 'over') finish();
}
function frame(now) {
  if (!game || paused || game.over) return;
  request = requestAnimationFrame(frame); // first, so that an error below can't stop the game
  try {
    play(now);
    failed = 0;
  } catch (error) {
    remember(error);
    if (game.over) $('menu').hidden = false;
    else if (++failed >= 30) { failed = 0; pause(); } // it isn't passing, so don't let the game run on unseen
  }
}
function play(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (cheer && (cheer.t += dt) >= CHEER) cheer = null;
  slide(dt);
  heard(game.step(dt));
  panels();
  draw();
}
function run() {
  cancelAnimationFrame(request);
  last = performance.now();
  request = requestAnimationFrame(frame);
}
function start(speedsUp) {
  started();
  game = newGame(speedsUp, Math.random, from);
  document.querySelector('[data-who]').dataset.board = boardId();
  paused = false;
  touch = null;
  cheer = null;
  shown = '';
  $('menu').hidden = true;
  sounds.tap();
  run();
}
// The level that Levels starts at, remembered for next time.
let from = 1;
function startAt(level) {
  from = Math.max(1, Math.min(FASTEST_START, Math.round(level) || 1));
  $('from').textContent = from;
  $('slower').disabled = from === 1;
  $('faster').disabled = from === FASTEST_START;
}
startAt(load('stack-from', 1));
for (const [id, by] of [['slower', -1], ['faster', 1]]) $(id).addEventListener('click', () => { startAt(from + by); save('stack-from', from); sounds.tap(); });
const boardId = () => (game.speedsUp ? 'stack-fast' : 'stack-relaxed');
function showResult() {
  $('title').textContent = standing()?.newBest ? 'New best!' : 'Stacked out';
  $('result').textContent = `${game.score.toLocaleString('en-US')} points, ${game.lines} ${game.lines === 1 ? 'line' : 'lines'}${game.speedsUp ? `, level ${game.level}` : ''}. ${standingText()}`;
}
function finish() {
  cheer = null;
  $('resume').hidden = true;
  $('modes').hidden = $('start-at').hidden = false;
  $('menu').hidden = false;
  finished(boardId(), game.score);
  showResult();
  sounds.oops();
}
// Switching players on the result screen moves the score, so the words change too.
document.addEventListener('player', () => { if (game?.over) showResult(); });
function pause() {
  if (!game || game.over || paused) return;
  paused = true;
  hold = null;
  touch = null;
  $('title').textContent = 'Paused';
  $('result').textContent = 'Your stack will wait.';
  $('resume').hidden = false;
  $('modes').hidden = $('start-at').hidden = true;
  $('menu').hidden = false;
}
function resume() {
  paused = false;
  $('menu').hidden = true;
  sounds.tap();
  run();
}

const playing = () => game && !paused && !game.over;
const acts = {
  left: () => game.move(-1),
  right: () => game.move(1),
  turn: () => game.rotate(),
  drop: () => heard(game.drop()),
  hold: () => { if (game.hold()) sounds.pop(); if (game.over) finish(); },
};
const act = (name) => { if (playing()) { acts[name](); panels(); draw(); } };

// Holding a move button or arrow key keeps sliding.
let hold = null;
function slide(dt) {
  if (!hold) return;
  hold.t += dt;
  while (hold && hold.t > 0.2) { hold.t -= hold.name === 'down' ? 0.045 : 0.055; if (hold.name === 'down') game.down(); else acts[hold.name](); }
}
for (const button of document.querySelectorAll('[data-act]')) {
  const name = button.dataset.act;
  button.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    act(name);
    if (name === 'left' || name === 'right') hold = { name, t: 0 };
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => { if (hold?.name === name) hold = null; });
  button.addEventListener('click', (e) => { if (e.detail === 0) act(name); }); // keyboard and screen readers
}
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'turn', ' ': 'drop', c: 'hold' };
addEventListener('keydown', (e) => {
  if (!playing()) return;
  if (e.key === 'p' || e.key === 'Escape') { pause(); return; }
  if (e.target.closest?.('button, a') && e.key === ' ') return;
  if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.repeat) { game.down(); hold = { name: 'down', t: 0 }; } return; }
  const name = KEYS[e.key];
  if (!name) return;
  e.preventDefault();
  if (e.repeat) return;
  act(name);
  if (name === 'left' || name === 'right') hold = { name, t: 0 };
});
addEventListener('keyup', (e) => { if (hold && (e.key === 'ArrowDown' ? 'down' : KEYS[e.key]) === hold.name) hold = null; });
addEventListener('blur', () => { hold = null; });

// On the board: drag to slide, tap to turn, pull down to speed up, flick down to drop.
let touch = null;
board.addEventListener('pointerdown', (e) => {
  if (!playing() || touch) return;
  e.preventDefault();
  try { board.setPointerCapture(e.pointerId); } catch { /* already lifted */ }
  touch = { id: e.pointerId, count: game.count, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, at: e.timeStamp, way: null, trail: [[e.timeStamp, e.clientY]] };
});
board.addEventListener('pointermove', (e) => {
  if (touch?.id !== e.pointerId || !playing()) return;
  touch.trail.push([e.timeStamp, e.clientY]);
  while (touch.trail.length > 2 && e.timeStamp - touch.trail[0][0] > 90) touch.trail.shift();
  if (touch.count !== game.count) return; // this drag belonged to the last piece
  const pull = Math.max(24, unit * 0.8);
  if (!touch.way) {
    const dx = Math.abs(e.clientX - touch.x0), dy = e.clientY - touch.y0;
    if (dx > pull * 0.6 && dx > dy) touch.way = 'across';
    else if (dy > pull * 0.8) touch.way = 'down';
    else return;
  }
  if (touch.way === 'across') {
    while (Math.abs(e.clientX - touch.x) >= pull) { const d = Math.sign(e.clientX - touch.x); touch.x += d * pull; game.move(d); }
  } else {
    while (e.clientY - touch.y >= pull) { touch.y += pull; game.down(); }
  }
  draw();
});
board.addEventListener('pointerup', (e) => {
  if (touch?.id !== e.pointerId) return;
  const t = touch;
  touch = null;
  if (!playing() || t.count !== game.count) return;
  const [at, y] = t.trail[0];
  const speed = (e.clientY - y) / Math.max(16, e.timeStamp - at);
  if (!t.way && e.timeStamp - t.at < 350) act('turn');
  else if (t.way === 'down' && speed > 0.9 && e.clientY - t.y0 > 50) act('drop');
});
board.addEventListener('pointercancel', () => { touch = null; });

document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('how', () => { if (reading()) pause(); });
$('pause').addEventListener('click', () => { sounds.tap(); pause(); });
$('resume').addEventListener('click', resume);
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => start(b.dataset.mode === 'fast')));
new ResizeObserver(fit).observe(board);
if (location.hostname === 'localhost') window.stack = { get game() { return game; }, KINDS }; // for tests
