import { svg } from '../art.js';
import { load, save, sounds } from '../common.js';
import { reading } from '../how.js';
import { finished, standing, standingText, started } from '../scores.js';
import { LEVELS, clear, counts, hideEggs, neighbors } from './eggsweeper-rules.js';

const HOLD = 350; // how long a press takes to plant a flag, in ms
const $ = (id) => document.getElementById(id);
const board = $('board');
const levels = [...document.querySelectorAll('.levels button')];
let id = load('eggsweeper-level', 'easy');
if (!Object.hasOwn(LEVELS, id)) id = 'easy';
let level, near, cells, eggs, numbers, open, flags;
let state; // 'ready' until the first tap, then 'playing', then 'won' or 'broken'
let broke; // the egg that was uncovered
let seconds = 0;
let flagging = false;
let round = 0; // goes up with each board, so an old timer can't touch a new one
let at = 0; // the square the arrow keys are on

const over = () => state === 'won' || state === 'broken';
const clock = () => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const tall = () => board.classList.contains('tall');

// Wide boards stand on end when the screen does. Squares keep their neighbors either way.
function fit() {
  const { width, height } = $('field').getBoundingClientRect();
  const turned = height > width;
  const [across, down] = turned ? [level.rows, level.cols] : [level.cols, level.rows];
  board.classList.toggle('tall', turned);
  board.style.setProperty('--long', level.cols);
  board.style.setProperty('--short', level.rows);
  board.style.setProperty('--cell', `${Math.floor(Math.min((width - 8) / across, (height - 8) / down, 84))}px`);
}

// What a square shows. An egg's place is put on the page only once the game is over.
function face(i) {
  if (open[i]) return numbers[i] ? `n${numbers[i]}` : 'clear';
  if (state === 'broken') {
    if (i === broke) return 'broken';
    if (flags[i]) return eggs[i] ? 'flag' : 'mistake';
    if (eggs[i]) return 'rotten';
  }
  return flags[i] ? 'flag' : 'hay';
}
const WORDS = { clear: 'clear', hay: 'hay', flag: 'flag', broken: 'broken rotten egg', rotten: 'rotten egg', mistake: 'flag, but no egg' };
function draw() {
  cells.forEach((cell, i) => {
    const shows = face(i);
    cell.tabIndex = i === at ? 0 : -1;
    if (cell.dataset.face === shows) return;
    cell.dataset.face = shows;
    const digit = /^n\d$/.test(shows);
    cell.className = `cell ${open[i] ? 'open' : 'covered'} ${shows}`;
    if (digit) cell.textContent = numbers[i];
    else if (shows === 'clear') cell.replaceChildren();
    else cell.innerHTML = svg(shows === 'mistake' ? 'flag' : shows === 'hay' ? 'straw' : shows);
    const x = i % level.cols, y = Math.floor(i / level.cols);
    cell.setAttribute('aria-label', `Row ${y + 1}, column ${x + 1}, ${digit ? numbers[i] : WORDS[shows]}`);
  });
  $('left').textContent = level.eggs - flags.filter(Boolean).length;
  $('time').textContent = clock();
  $('dig').setAttribute('aria-pressed', !flagging);
  $('flag').setAttribute('aria-pressed', flagging);
}

function deal() {
  started();
  round++;
  level = LEVELS[id];
  near = neighbors(level);
  eggs = numbers = near.map(() => 0);
  open = near.map(() => false);
  flags = near.map(() => false);
  state = 'ready';
  broke = null;
  seconds = 0;
  at = 0;
  flagging = false;
  $('panel').hidden = true;
  document.querySelector('[data-who]').dataset.board = `eggsweeper-${id}`;
  levels.forEach((b) => b.setAttribute('aria-pressed', b.dataset.level === id));
  cells = near.map((_, i) => {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.dataset.i = i;
    return cell;
  });
  board.replaceChildren(...cells);
  fit();
  draw();
}

function plant(i) {
  if (over() || open[i]) return;
  flags[i] = !flags[i];
  sounds.pop();
  draw();
}
function dig(i) {
  if (over() || flags[i]) return;
  let tries = [i];
  if (open[i]) {
    // Tapping a number that has all its flags clears the rest around it.
    tries = near[i].filter((j) => !open[j] && !flags[j]);
    if (!numbers[i] || !tries.length || near[i].filter((j) => flags[j]).length !== numbers[i]) return;
  }
  if (state === 'ready') {
    eggs = hideEggs(level, i);
    numbers = counts(eggs, near);
    state = 'playing';
  }
  broke = tries.find((j) => eggs[j]) ?? null;
  if (broke !== null) { end('broken'); return; }
  tries.forEach((j) => clear(j, open, numbers, near, (k) => flags[k]));
  if (open.every((o, j) => o || eggs[j])) end('won');
  else { sounds.tap(); draw(); }
}
function use(i) {
  at = i;
  if (flagging && !open[i]) plant(i); else dig(i);
}

function end(how) {
  state = how;
  if (how === 'won') {
    flags = eggs.map(Boolean);
    seconds = Math.max(1, seconds);
    finished(`eggsweeper-${id}`, seconds);
    sounds.win();
  } else sounds.oops();
  draw();
  const mine = round;
  // Time to see what happened before the panel covers it.
  setTimeout(() => { if (mine === round) showPanel(); }, how === 'won' ? 700 : 1300);
}
function showResult() {
  $('result').textContent = state === 'won' ? `Every rotten egg found in ${clock()}. ${standingText()}` : 'You broke a rotten egg.';
}
function showPanel() {
  $('title').textContent = state === 'won' ? 'Egg-cellent!' : 'Pee-yew!';
  $('picture').innerHTML = svg(state === 'won' ? 'rotten' : 'broken');
  showResult();
  $('panel').hidden = false;
  $('again').focus({ preventScroll: true });
}
// Switching players on the result screen moves the score, so the words change too.
document.addEventListener('player', () => { if (state === 'won' && standing()) showResult(); });

// Holding a square plants a flag. The click that may follow the hold is ignored.
let press = null;
let held = false;
const cellAt = (e) => { const cell = e.target.closest('.cell'); return cell ? Number(cell.dataset.i) : null; };
const letGo = () => { clearTimeout(press?.timer); press = null; };
board.addEventListener('pointerdown', (e) => {
  letGo();
  held = false;
  const i = cellAt(e);
  if (i === null || e.button !== 0 || e.ctrlKey || !e.isPrimary) return;
  press = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { press = null; held = true; plant(i); }, HOLD) };
});
board.addEventListener('pointermove', (e) => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) letGo(); });
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) board.addEventListener(type, letGo);
board.addEventListener('click', (e) => {
  const i = cellAt(e);
  if (held) held = false;
  else if (i !== null) use(i);
});
// The right mouse button plants one too. Touch screens can also send this for a hold, which is already handled.
board.addEventListener('contextmenu', (e) => { const i = cellAt(e); if (i !== null && e.pointerType === 'mouse') plant(i); });

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
board.addEventListener('keydown', (e) => {
  held = false;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (ARROWS[e.key]) {
    const [right, down] = tall() ? [...ARROWS[e.key]].reverse() : ARROWS[e.key];
    const x = Math.min(level.cols - 1, Math.max(0, (at % level.cols) + right));
    const y = Math.min(level.rows - 1, Math.max(0, Math.floor(at / level.cols) + down));
    at = y * level.cols + x;
    draw();
    cells[at].focus();
  } else if (e.key === 'f') plant(at);
  else return;
  e.preventDefault();
});

levels.forEach((b) => b.addEventListener('click', () => {
  sounds.tap();
  if (b.dataset.level === id) return;
  id = b.dataset.level;
  save('eggsweeper-level', id);
  deal();
}));
$('dig').addEventListener('click', () => { flagging = false; sounds.tap(); draw(); });
$('flag').addEventListener('click', () => { flagging = true; sounds.tap(); draw(); });
for (const button of ['new', 'again']) $(button).addEventListener('click', () => { sounds.tap(); deal(); });
$('stay').addEventListener('click', () => { sounds.tap(); $('panel').hidden = true; });
// The clock stops while the app is in the background, or "How it works" is open.
setInterval(() => { if (state === 'playing' && !document.hidden && !reading()) { seconds++; $('time').textContent = clock(); } }, 1000);

deal();
new ResizeObserver(fit).observe($('field'));
if (location.hostname === 'localhost') window.eggsweeper = { get game() { return { eggs, numbers, open, flags, state, seconds, near }; } }; // for tests
